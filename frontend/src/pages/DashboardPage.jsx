import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bike,
    CheckCircle2,
    AlertCircle,
    PiggyBank,
} from "lucide-react";

import StatCard from "../components/StatCard";
import RecentRentals from "../components/RecentRentals";
import Header from "../components/Header.jsx";
import PageNotice from "../components/PageNotice.jsx";
import UpdateRentalDrawer from "../components/UpdateRentalDrawer.jsx";
import { bikesApi, paymentsApi, rentalsApi } from "../utils/api.js";
import { processReturn } from "../utils/processReturn.js";

const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

// Every number on the dashboard comes from the bikes, rentals and payments lists.
const computeStats = (bikes, rentals, payments) => {
    const completedRentalIds = new Set(
        rentals.filter((r) => r.status === "COMPLETED").map((r) => r.id)
    );
    // Revenue counts only money that's fully in: Paid payments of Completed rentals (overdue fees included).
    const revenue = payments
        .filter((p) => p.paymentStatus === "PAID" && completedRentalIds.has(p.rentalId))
        .reduce((sum, p) => sum + Number(p.totalAmount || 0), 0);

    return {
        availableBikes: bikes.filter((b) => b.status === "AVAILABLE").length,
        rentedBikes: bikes.filter((b) => b.status === "RENTED").length,
        totalBikes: bikes.length,
        overdueRentals: rentals.filter((r) => r.status === "OVERDUE"),
        completedPaidCount: payments.filter(
            (p) => p.paymentStatus === "PAID" && completedRentalIds.has(p.rentalId)
        ).length,
        revenue,
    };
};

export default function Dashboard() {
    const navigate = useNavigate();
    const [bikes, setBikes] = useState([]);
    const [rentals, setRentals] = useState([]);
    const [payments, setPayments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [rentalToReturn, setRentalToReturn] = useState(null);

    const loadData = useCallback(
        () =>
            Promise.all([bikesApi.list(), rentalsApi.list(), paymentsApi.list()]).then(
                ([bikeList, rentalList, paymentList]) => {
                    setBikes(bikeList);
                    setRentals(rentalList);
                    setPayments(paymentList);
                    setLoadError("");
                }
            ),
        []
    );

    const refresh = useCallback(
        () =>
            loadData()
                .catch((err) => setLoadError(err.message))
                .finally(() => setIsLoading(false)),
        [loadData]
    );

    useEffect(() => {
        refresh();
    }, [refresh]);

    const handleRetry = () => {
        setIsLoading(true);
        refresh();
    };

    // Same as on the Rentals page: save the return, then complete it on the Payments page.
    const handleProcessReturn = async (returnedRental) => {
        navigate(await processReturn(returnedRental));
    };

    const stats = useMemo(
        () => computeStats(bikes, rentals, payments),
        [bikes, rentals, payments]
    );

    // "–" while loading or if the data couldn't load, so no misleading zeros.
    const show = (value) => (isLoading || loadError ? "–" : value);

    return (
        <div className="min-h-screen bg-[#fcfcfc]">
            <main className="min-h-screen pl-64">
                {/* Header */}
                <Header title={"Dashboard"} />

                {/* Dashboard Content */}
                <div className="space-y-6 p-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight">
                                Welcome back!
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Here's an overview of your bike fleet and active rentals today.
                            </p>
                        </div>
                    </div>

                    <PageNotice isLoading={false} message={loadError} onRetry={handleRetry} />

                    {/* Statistics */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Available Bikes"
                            value={show(stats.availableBikes)}
                            description={`Ready for rental`}
                            icon={CheckCircle2}
                        />

                        <StatCard
                            title="Rented Bikes"
                            value={show(stats.rentedBikes)}
                            description="On a rental until it's completed"
                            icon={Bike}
                        />

                        <StatCard
                            title="Overdue Rentals"
                            value={show(stats.overdueRentals.length)}
                            description="Past expected return date"
                            icon={AlertCircle}
                        />

                        <StatCard
                            title="Total Revenue"
                            value={show(formatCurrency(stats.revenue))}
                            description={`From ${show(stats.completedPaidCount)} completed & paid transaction${
                                stats.completedPaidCount === 1 ? "" : "s"
                            }`}
                            icon={PiggyBank}
                        />
                    </div>

                    {/* Overdue Rental Transactions */}
                    <RecentRentals
                        rentals={stats.overdueRentals}
                        isLoading={isLoading}
                        onProcessReturn={(rental) => setRentalToReturn(rental)}
                    />
                </div>
            </main>

            <UpdateRentalDrawer
                isOpen={Boolean(rentalToReturn)}
                rental={rentalToReturn}
                onClose={() => setRentalToReturn(null)}
                onProcessReturn={handleProcessReturn}
                startReturn
                bikes={bikes}
            />
        </div>
    );
}
