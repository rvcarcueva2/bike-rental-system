import {
    Bike,
    CheckCircle2,
    AlertCircle,
    PiggyBank,
    Plus,
} from "lucide-react";

import StatCard from "../components/StatCard";
import RecentRentals from "../components/RecentRentals";
import Header from "../components/Header.jsx";

export default function Dashboard({ onNewRental }) {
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

                        {/* Quick Action to trigger Step 1 / Step 5 of the workflow */}
                        <button
                            onClick={onNewRental}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600"
                        >
                            <Plus size={16} />
                            New Rental Transaction
                        </button>
                    </div>

                    {/* Statistics */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Available Bikes"
                            value="14"
                            description="Ready for rental"
                            icon={CheckCircle2}
                        />

                        <StatCard
                            title="Rented Bikes"
                            value="6"
                            description="Currently out with customers"
                            icon={Bike}
                        />

                        <StatCard
                            title="Overdue Rentals"
                            value="2"
                            description="Past expected return date"
                            icon={AlertCircle}
                        />

                        <StatCard
                            title="Total Revenue"
                            value="₱48,500"
                            description="Completed & paid transactions"
                            icon={PiggyBank}
                        />
                    </div>

                    {/* Recent Rental Transactions */}
                    <RecentRentals />
                </div>
            </main>
        </div>
    );
}