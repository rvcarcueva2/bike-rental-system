import {useState, useMemo, useEffect, useCallback} from "react";
import {useNavigate} from "react-router-dom";
import Header from "../components/Header.jsx";
import RentalTable from "../components/RentalTable.jsx";
import FilterSelect from "../components/FilterSelect.jsx";
import AddRentalDrawer from "../components/AddRentalDrawer.jsx";
import UpdateRentalDrawer from "../components/UpdateRentalDrawer.jsx";
import PageNotice from "../components/PageNotice.jsx";
import {bikesApi, rentalsApi} from "../utils/api.js";
import {processReturn} from "../utils/processReturn.js";

const statusOptions = [
    {value: "ALL", label: "All"},
    {value: "PENDING", label: "Pending", dot: "bg-amber-500"},
    {value: "ACTIVE", label: "Active", dot: "bg-blue-500"},
    {value: "OVERDUE", label: "Overdue", dot: "bg-red-500"},
    {value: "RETURNED", label: "Returned", dot: "bg-purple-500"},
    {value: "COMPLETED", label: "Completed", dot: "bg-emerald-500"},
];

const paymentOptions = [
    {value: "ALL", label: "All"},
    {value: "PAID", label: "Paid", dot: "bg-emerald-500"},
    {value: "PARTIAL", label: "Partial", dot: "bg-orange-500"},
    {value: "UNPAID", label: "Unpaid", dot: "bg-amber-500"},
];

export default function RentalsPage() {
    const navigate = useNavigate();
    const [bikes, setBikes] = useState([]);
    const [rentals, setRentals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    // Picked statuses; an empty list means "All".
    const [statusFilter, setStatusFilter] = useState([]);
    const [paymentFilter, setPaymentFilter] = useState("ALL");
    const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
    const [selectedRentalForEdit, setSelectedRentalForEdit] = useState(null);

    // Rentals change bike statuses on the server (Rented / Available), so both lists reload together.
    const loadData = useCallback(
        () =>
            Promise.all([rentalsApi.list(), bikesApi.list()]).then(
                ([rentalList, bikeList]) => {
                    setRentals(rentalList);
                    setBikes(bikeList);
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

    // The drawers wait for these; a rejected promise shows the server's errors in the form.
    const handleAddRental = async (newRental) => {
        const created = await rentalsApi.create(newRental);
        refresh();
        return created;
    };

    const handleUpdateRental = async (updatedRental) => {
        const saved = await rentalsApi.update(updatedRental.id, updatedRental);
        refresh();
        return saved;
    };

    // Process Return: save the rental as Returned, then open its payment on the Payments page to complete it.
    const handleProcessReturn = async (returnedRental) => {
        navigate(await processReturn(returnedRental));
    };

    const filteredRentals = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return rentals.filter((rental) => {
            const matchesStatus =
                statusFilter.length === 0 || statusFilter.includes(rental.status);
            const matchesPayment =
                paymentFilter === "ALL" || rental.paymentStatus === paymentFilter;

            const formattedId = `rnt-${String(rental.id).padStart(4, "0")}`;
            const matchesSearch =
                !query ||
                rental.customerName.toLowerCase().includes(query) ||
                rental.bikeName.toLowerCase().includes(query) ||
                formattedId.includes(query);

            return matchesStatus && matchesPayment && matchesSearch;
        });
    }, [rentals, searchQuery, statusFilter, paymentFilter]);

    return (
        <div className="min-h-screen bg-[#fcfcfc]">
            <main className="min-h-screen pl-64">
                <Header title="Rentals"/>

                <div className="space-y-6 p-8">
                    {/* Page Heading + Action */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight">
                                Rental Transactions
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Manage active rentals, release bikes, process returns, and complete inspections.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsAddDrawerOpen(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 5v14"/>
                                <path d="M5 12h14"/>
                            </svg>
                            New Rental
                        </button>
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:max-w-xs">
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                            >
                                <circle cx="11" cy="11" r="8"/>
                                <path d="m21 21-4.3-4.3"/>
                            </svg>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search rental ID, customer, or bike..."
                                aria-label="Search rentals"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3.5 pl-9 text-sm text-slate-700 placeholder:text-slate-400 transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <FilterSelect
                                value={statusFilter}
                                onChange={setStatusFilter}
                                options={statusOptions}
                                multiple
                                prefix="Status"
                                ariaLabel="Filter by rental status"
                            />

                            <FilterSelect
                                value={paymentFilter}
                                onChange={setPaymentFilter}
                                options={paymentOptions}
                                prefix="Payment"
                                ariaLabel="Filter by payment status"
                            />
                        </div>
                    </div>

                    <PageNotice
                        isLoading={isLoading}
                        message={loadError}
                        onRetry={handleRetry}
                    />

                    {!isLoading && (
                        <RentalTable
                            rentals={filteredRentals}
                            onEditRental={(rental) => setSelectedRentalForEdit(rental)}
                        />
                    )}
                </div>
            </main>

            <AddRentalDrawer
                isOpen={isAddDrawerOpen}
                onClose={() => setIsAddDrawerOpen(false)}
                onAddRental={handleAddRental}
                bikes={bikes}
            />

            <UpdateRentalDrawer
                isOpen={Boolean(selectedRentalForEdit)}
                rental={selectedRentalForEdit}
                onClose={() => setSelectedRentalForEdit(null)}
                onUpdateRental={handleUpdateRental}
                onProcessReturn={handleProcessReturn}
                bikes={bikes}
            />
        </div>
    );
}