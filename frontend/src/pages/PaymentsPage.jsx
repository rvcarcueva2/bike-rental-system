import { useState, useMemo } from "react";
import Header from "../components/Header.jsx";
import PaymentTable from "../components/PaymentTable.jsx";
import FilterSelect from "../components/FilterSelect.jsx";
import AddPaymentDrawer from "../components/AddPaymentDrawer.jsx";
import UpdatePaymentDrawer from "../components/UpdatePaymentDrawer.jsx";

const initialRentals = [
    {
        id: 1,
        customerName: "Juan Dela Cruz",
        bikeId: 1,
        bikeName: "Trailblazer Pro (BK-001)",
        hourlyRate: 120.0,
        hours: 5,
        baseAmount: 600.0,
        overdueFee: 0.0,
        amountPaid: 600.0,
        status: "ACTIVE",
    },
    {
        id: 2,
        customerName: "Maria Clara",
        bikeId: 3,
        bikeName: "Ridge Runner (BK-003)",
        hourlyRate: 110.0,
        hours: 5,
        baseAmount: 550.0,
        overdueFee: 120.0,
        amountPaid: 550.0,
        status: "OVERDUE",
    },
    {
        id: 3,
        customerName: "Jose Rizal",
        bikeId: 2,
        bikeName: "Velocity Aero (BK-002)",
        hourlyRate: 150.0,
        hours: 4,
        baseAmount: 600.0,
        overdueFee: 0.0,
        amountPaid: 0.0,
        status: "PENDING",
    },
];

const initialPayments = [
    {
        id: 1,
        rentalId: 1,
        bikeId: 1,
        customerName: "Juan Dela Cruz",
        baseAmount: 600.0,
        overdueFee: 0.0,
        totalAmount: 600.0,
        amountPaid: 600.0,
        paymentMethod: "GCash",
        paymentStatus: "PAID",
        paidAt: "Dec 08, 2026 8:30 AM",
    },
    {
        id: 2,
        rentalId: 2,
        bikeId: 3,
        customerName: "Maria Clara",
        baseAmount: 550.0,
        overdueFee: 120.0,
        totalAmount: 670.0,
        amountPaid: 550.0,
        paymentMethod: "Cash",
        paymentStatus: "PARTIAL",
        paidAt: "Dec 07, 2026 9:00 AM",
    },
    {
        id: 3,
        rentalId: 4,
        bikeId: 4,
        customerName: "Andres Bonifacio",
        baseAmount: 360.0,
        overdueFee: 0.0,
        totalAmount: 360.0,
        amountPaid: 360.0,
        paymentMethod: "Bank Transfer",
        paymentStatus: "PAID",
        paidAt: "Dec 08, 2026 7:00 AM",
    },
];

const statusOptions = [
    { value: "ALL", label: "All" },
    { value: "PAID", label: "Paid", dot: "bg-emerald-500" },
    { value: "PARTIAL", label: "Partial", dot: "bg-amber-500" },
    { value: "UNPAID", label: "Unpaid", dot: "bg-rose-500" },
];

const methodOptions = [
    { value: "ALL", label: "All" },
    { value: "Cash", label: "Cash" },
    { value: "Bank Transfer", label: "Bank Transfer" },
    { value: "GCash", label: "GCash" },
];

export default function PaymentsPage({ rentals: propRentals }) {
    const [rentals] = useState(propRentals || initialRentals);
    const [payments, setPayments] = useState(initialPayments);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [methodFilter, setMethodFilter] = useState("ALL");
    const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
    const [selectedPaymentForEdit, setSelectedPaymentForEdit] = useState(null);

    const handleConfirmPayment = (newPayment) => {
        setPayments((prev) => {
            const nextId =
                prev.length > 0
                    ? Math.max(...prev.map((p) => Number(p.id) || 0)) + 1
                    : 1;
            return [{ id: nextId, ...newPayment }, ...prev];
        });
    };

    const handleUpdatePayment = (updatedPayment) => {
        setPayments((prev) =>
            prev.map((item) => (item.id === updatedPayment.id ? updatedPayment : item))
        );
    };

    const filteredPayments = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return payments.filter((payment) => {
            const matchesStatus =
                statusFilter === "ALL" || payment.paymentStatus === statusFilter;
            const matchesMethod =
                methodFilter === "ALL" || payment.paymentMethod === methodFilter;

            const txCode = `pay-${String(payment.id).padStart(4, "0")}`;
            const matchesSearch =
                !query ||
                String(payment.customerName || "").toLowerCase().includes(query) ||
                txCode.includes(query);

            return matchesStatus && matchesMethod && matchesSearch;
        });
    }, [payments, searchQuery, statusFilter, methodFilter]);

    return (
        <div className="min-h-screen bg-[#fcfcfc]">
            <main className="min-h-screen pl-72">
                <Header title="Payments" />

                <div className="space-y-6 p-8">
                    {/* Page Heading + Action */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight">
                                Payments & Fees
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Track upfront rental payments, overdue fees, and settlement methods.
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
                                <path d="M12 5v14" />
                                <path d="M5 12h14" />
                            </svg>
                            New Payment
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
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.3-4.3" />
                            </svg>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search transaction ID or customer..."
                                aria-label="Search payments"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3.5 pl-9 text-sm text-slate-700 placeholder:text-slate-400 transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <FilterSelect
                                value={statusFilter}
                                onChange={setStatusFilter}
                                options={statusOptions}
                                prefix="Status"
                                ariaLabel="Filter by payment status"
                            />

                            <FilterSelect
                                value={methodFilter}
                                onChange={setMethodFilter}
                                options={methodOptions}
                                prefix="Method"
                                ariaLabel="Filter by payment method"
                            />
                        </div>
                    </div>

                    <PaymentTable
                        payments={filteredPayments}
                        onEditPayment={(payment) => setSelectedPaymentForEdit(payment)}
                    />
                </div>
            </main>

            <AddPaymentDrawer
                isOpen={isAddDrawerOpen}
                onClose={() => setIsAddDrawerOpen(false)}
                onConfirmPayment={handleConfirmPayment}
                rentals={rentals}
            />

            <UpdatePaymentDrawer
                isOpen={Boolean(selectedPaymentForEdit)}
                payment={selectedPaymentForEdit}
                onClose={() => setSelectedPaymentForEdit(null)}
                onUpdatePayment={handleUpdatePayment}
            />
        </div>
    );
}