import {useState, useMemo} from "react";
import Header from "../components/Header.jsx";
import RentalTable from "../components/RentalTable.jsx";
import FilterSelect from "../components/FilterSelect.jsx";
import AddRentalDrawer from "../components/AddRentalDrawer.jsx";
import UpdateRentalDrawer from "../components/UpdateRentalDrawer.jsx";

const initialBikes = [
    {
        id: 1,
        categoryId: 1,
        name: "Trailblazer Pro",
        brand: "Trek",
        model: "Marlin 7",
        hourlyRate: 120.0,
        dailyRate: 650.0,
        status: "AVAILABLE",
    },
    {
        id: 2,
        categoryId: 2,
        name: "Velocity Aero",
        brand: "Specialized",
        model: "Allez E5",
        hourlyRate: 150.0,
        dailyRate: 800.0,
        status: "AVAILABLE",
    },
    {
        id: 3,
        categoryId: 1,
        name: "Ridge Runner",
        brand: "Giant",
        model: "Talon 2",
        hourlyRate: 110.0,
        dailyRate: 600.0,
        status: "RENTED",
    },
    {
        id: 4,
        categoryId: 3,
        name: "Breeze Commuter",
        brand: "Polygon",
        model: "Path 2",
        hourlyRate: 90.0,
        dailyRate: 480.0,
        status: "AVAILABLE",
    },
    {
        id: 5,
        categoryId: 1,
        name: "Summit Hardtail",
        brand: "Cannondale",
        model: "Trail 5",
        hourlyRate: 125.0,
        dailyRate: 675.0,
        status: "MAINTENANCE",
    },
];

const initialRentals = [
    {
        id: 1,
        customerId: 1,
        customerName: "Juan Dela Cruz",
        bikeId: 1,
        bikeName: "Trailblazer Pro (BK-001)",
        rentalDate: "Dec 08, 2026 08:30 AM",
        expectedReturnDate: "Dec 08, 2026 05:30 PM",
        actualReturnDate: null,
        totalAmount: 650.0,
        paymentStatus: "PAID",
        status: "ACTIVE",
    },
    {
        id: 2,
        customerId: 2,
        customerName: "Maria Clara",
        bikeId: 3,
        bikeName: "Ridge Runner (BK-003)",
        rentalDate: "Dec 07, 2026 09:00 AM",
        expectedReturnDate: "Dec 07, 2026 06:00 PM",
        actualReturnDate: null,
        totalAmount: 600.0,
        paymentStatus: "PAID",
        status: "OVERDUE",
    },
    {
        id: 3,
        customerId: 3,
        customerName: "Jose Rizal",
        bikeId: 2,
        bikeName: "Velocity Aero (BK-002)",
        rentalDate: "Dec 08, 2026 10:15 AM",
        expectedReturnDate: "Dec 09, 2026 10:15 AM",
        actualReturnDate: null,
        totalAmount: 800.0,
        paymentStatus: "PAID",
        status: "ACTIVE",
    },
    {
        id: 4,
        customerId: 4,
        customerName: "Andres Bonifacio",
        bikeId: 4,
        bikeName: "Breeze Commuter (BK-004)",
        rentalDate: "Dec 08, 2026 07:00 AM",
        expectedReturnDate: "Dec 08, 2026 11:00 AM",
        actualReturnDate: "Dec 08, 2026 10:50 AM",
        totalAmount: 360.0,
        paymentStatus: "PAID",
        status: "RETURNED",
    },
    {
        id: 5,
        customerId: 5,
        customerName: "Gabriela Silang",
        bikeId: 1,
        bikeName: "Trailblazer Pro (BK-001)",
        rentalDate: "Dec 06, 2026 01:00 PM",
        expectedReturnDate: "Dec 06, 2026 05:00 PM",
        actualReturnDate: "Dec 06, 2026 04:55 PM",
        totalAmount: 480.0,
        paymentStatus: "PAID",
        status: "COMPLETED",
    },
];

const statusOptions = [
    {value: "ALL", label: "All"},
    {value: "PENDING", label: "PENDING", dot: "bg-amber-500"},
    {value: "ACTIVE", label: "ACTIVE", dot: "bg-blue-500"},
    {value: "OVERDUE", label: "OVERDUE", dot: "bg-red-500"},
    {value: "RETURNED", label: "RETURNED", dot: "bg-purple-500"},
    {value: "COMPLETED", label: "COMPLETED", dot: "bg-emerald-500"},
];

const paymentOptions = [
    {value: "ALL", label: "All"},
    {value: "PAID", label: "PAID", dot: "bg-emerald-500"},
    {value: "UNPAID", label: "UNPAID", dot: "bg-amber-500"},
];

export default function RentalsPage({bikes: propBikes}) {
    const [bikes, setBikes] = useState(propBikes || initialBikes);
    const [rentals, setRentals] = useState(initialRentals);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [paymentFilter, setPaymentFilter] = useState("ALL");
    const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
    const [selectedRentalForEdit, setSelectedRentalForEdit] = useState(null);

    const handleAddRental = (newRentalData) => {
        setRentals((prev) => {
            const nextId =
                prev.length > 0
                    ? Math.max(...prev.map((r) => Number(r.id) || 0)) + 1
                    : 1;
            return [{id: nextId, ...newRentalData}, ...prev];
        });

        // Mark assigned bike as RENTED
        if (newRentalData.bikeId) {
            setBikes((prev) =>
                prev.map((b) =>
                    Number(b.id) === Number(newRentalData.bikeId)
                        ? {...b, status: "RENTED"}
                        : b
                )
            );
        }
    };

    const handleUpdateRental = (updatedRental) => {
        const previousBikeId = rentals.find(
            (item) => item.id === updatedRental.id
        )?.bikeId;

        setRentals((prev) =>
            prev.map((item) => (item.id === updatedRental.id ? updatedRental : item))
        );

        // Bike was swapped: free the old bike and mark the new one as RENTED
        if (
            previousBikeId !== undefined &&
            Number(previousBikeId) !== Number(updatedRental.bikeId)
        ) {
            setBikes((prev) =>
                prev.map((b) => {
                    if (Number(b.id) === Number(previousBikeId)) {
                        return {...b, status: "AVAILABLE"};
                    }
                    if (Number(b.id) === Number(updatedRental.bikeId)) {
                        return {...b, status: "RENTED"};
                    }
                    return b;
                })
            );
        }
    };

    const handleReturnBike = (rental) => {
        const nowFormatted = new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Manila",
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        }).format(new Date());

        setRentals((prev) =>
            prev.map((item) =>
                item.id === rental.id
                    ? {
                        ...item,
                        actualReturnDate: nowFormatted,
                        status: "RETURNED",
                    }
                    : item
            )
        );
    };

    const handleCompleteRental = (rental) => {
        setRentals((prev) =>
            prev.map((item) =>
                item.id === rental.id ? {...item, status: "COMPLETED"} : item
            )
        );

        if (rental.bikeId) {
            setBikes((prev) =>
                prev.map((b) =>
                    Number(b.id) === Number(rental.bikeId)
                        ? {...b, status: "AVAILABLE"}
                        : b
                )
            );
        }
    };

    const filteredRentals = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return rentals.filter((rental) => {
            const matchesStatus =
                statusFilter === "ALL" || rental.status === statusFilter;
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
            <main className="min-h-screen pl-72">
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

                    <RentalTable
                        rentals={filteredRentals}
                        onReturnBike={handleReturnBike}
                        onCompleteRental={handleCompleteRental}
                        onEditRental={(rental) => setSelectedRentalForEdit(rental)}
                    />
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
                bikes={bikes}
            />
        </div>
    );
}