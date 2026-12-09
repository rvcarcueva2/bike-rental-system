import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import PaymentTable from "../components/PaymentTable.jsx";
import FilterSelect from "../components/FilterSelect.jsx";
import AddPaymentDrawer from "../components/AddPaymentDrawer.jsx";
import UpdatePaymentDrawer from "../components/UpdatePaymentDrawer.jsx";
import PageNotice from "../components/PageNotice.jsx";
import { paymentsApi, rentalsApi } from "../utils/api.js";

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

export default function PaymentsPage() {
    // Only Pending rentals can be paid, so that's all the New Payment drawer needs.
    const [pendingRentals, setPendingRentals] = useState([]);
    const [payments, setPayments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [methodFilter, setMethodFilter] = useState("ALL");
    const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
    const [selectedPaymentForEdit, setSelectedPaymentForEdit] = useState(null);

    // /payments?rentalId=1 (from Process Return on the Rentals page) opens that rental's
    // payment with a Complete button. Closing the drawer removes the param.
    const [searchParams, setSearchParams] = useSearchParams();
    const completeRentalId = Number(searchParams.get("rentalId")) || null;
    const paymentToComplete = completeRentalId
        ? payments.find((p) => p.rentalId === completeRentalId) ?? null
        : null;
    const closeComplete = () =>
        setSearchParams(
            (params) => {
                params.delete("rentalId");
                return params;
            },
            { replace: true }
        );

    // Paying a Pending rental makes it Active on the server, so both lists reload together.
    const loadData = useCallback(
        () =>
            Promise.all([paymentsApi.list(), rentalsApi.list({ status: "PENDING" })]).then(
                ([paymentList, rentalList]) => {
                    setPayments(paymentList);
                    setPendingRentals(rentalList);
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
    const handleConfirmPayment = async (newPayment) => {
        const created = await paymentsApi.create(newPayment);
        refresh();
        return created;
    };

    // kind is "extension" or "overdue"; the server adds what's left of that fee to Amount Paid.
    const settleFee = (paymentId, kind, method) =>
        kind === "extension"
            ? paymentsApi.settleExtension(paymentId, method)
            : paymentsApi.settleOverdue(paymentId, method);

    const handleSettleFee = async (paymentId, kind, method) => {
        await settleFee(paymentId, kind, method);
        refresh();
    };

    // Complete: settle the fees that were picked, then mark the rental Completed (frees the bike).
    const handleCompleteRental = async (payment, methods) => {
        let settledAny = false;
        for (const kind of ["extension", "overdue"]) {
            if (methods[kind]) {
                await settleFee(payment.id, kind, methods[kind]);
                settledAny = true;
            }
        }
        if (settledAny) await refresh();
        const rental = await rentalsApi.get(payment.rentalId);
        await rentalsApi.update(rental.id, {
            id: rental.id,
            bikeId: rental.bikeId,
            customerName: rental.customerName,
            rentalDate: rental.rentalDate,
            expectedReturnDate: rental.expectedReturnDate,
            actualReturnDate: rental.actualReturnDate,
            status: "COMPLETED",
        });
        refresh();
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
            <main className="min-h-screen pl-64">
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

                    <PageNotice
                        isLoading={isLoading}
                        message={loadError}
                        onRetry={handleRetry}
                    />

                    {!isLoading && !loadError && completeRentalId && !paymentToComplete && (
                        <p role="alert" className="text-sm text-red-600">
                            RNT-{String(completeRentalId).padStart(4, "0")} has no payment to complete.
                        </p>
                    )}

                    {!isLoading && (
                        <PaymentTable
                            payments={filteredPayments}
                            onEditPayment={(payment) => setSelectedPaymentForEdit(payment)}
                        />
                    )}
                </div>
            </main>

            <AddPaymentDrawer
                isOpen={isAddDrawerOpen}
                onClose={() => setIsAddDrawerOpen(false)}
                onConfirmPayment={handleConfirmPayment}
                rentals={pendingRentals}
            />

            <UpdatePaymentDrawer
                isOpen={Boolean(selectedPaymentForEdit)}
                payment={selectedPaymentForEdit}
                onClose={() => setSelectedPaymentForEdit(null)}
                onSettleFee={handleSettleFee}
            />

            <UpdatePaymentDrawer
                isOpen={Boolean(paymentToComplete)}
                payment={paymentToComplete}
                onClose={closeComplete}
                onComplete={handleCompleteRental}
            />
        </div>
    );
}