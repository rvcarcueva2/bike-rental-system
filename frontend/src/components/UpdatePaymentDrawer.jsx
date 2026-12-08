import { useState, useRef, useEffect, useCallback } from "react";
import ConfirmDialog from "./ConfirmDialog.jsx";
import FieldError from "./FieldError.jsx";
import { dropdownBorderClass } from "../utils/formStyles.js";

const paymentMethods = [
    { value: "Cash", label: "Cash", description: "Over-the-counter cash payment" },
    { value: "Bank Transfer", label: "Bank Transfer", description: "Direct bank deposit or InstaPay" },
    { value: "GCash", label: "GCash", description: "E-wallet mobile transfer" },
];

const formatPaymentId = (id) =>
    id !== undefined && id !== null ? `PAY-${String(id).padStart(4, "0")}` : "";

const formatRentalId = (id) =>
    id !== undefined && id !== null ? `RNT-${String(id).padStart(4, "0")}` : "";

const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const disabledBaseClass =
    "h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm tabular-nums focus:outline-none";
const disabledInputClass = `${disabledBaseClass} font-medium text-slate-500`;

function PaymentMethodDropdown({
    value,
    onChange,
    disabled = false,
    invalid = false,
    placeholder = "Select a method",
    ariaDescribedBy,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedMethod = paymentMethods.find((m) => m.value === value);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (e) => {
            if (e.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    if (disabled) {
        return (
            <div className={`flex items-center justify-between ${disabledInputClass}`}>
                <span className={selectedMethod ? "" : "font-normal text-slate-400"}>
                    {selectedMethod ? selectedMethod.label : placeholder}
                </span>
                <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-slate-300"
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </div>
        );
    }

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-invalid={invalid || undefined}
                aria-describedby={ariaDescribedBy}
                onClick={() => setIsOpen((prev) => !prev)}
                className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3.5 text-sm transition-all duration-200 ease-out ${dropdownBorderClass(
                    isOpen,
                    invalid
                )}`}
            >
                <span
                    className={
                        selectedMethod ? "font-medium text-slate-900" : "text-slate-400"
                    }
                >
                    {selectedMethod ? selectedMethod.label : placeholder}
                </span>

                <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`text-slate-400 transition-transform duration-200 ease-out ${
                        isOpen ? "rotate-180 text-slate-700" : ""
                    }`}
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            <div
                role="listbox"
                className={`absolute left-0 z-50 mt-1.5 w-full origin-top rounded-xl border border-slate-200/80 bg-white p-1 shadow-md transition-all duration-150 ease-out ${
                    isOpen
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                }`}
            >
                {paymentMethods.map((method) => {
                    const isSelected = method.value === value;

                    return (
                        <button
                            key={method.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                                onChange(method.value);
                                setIsOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                                isSelected
                                    ? "bg-slate-100 font-medium text-slate-900"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                        >
                            <div>
                                <div className="leading-snug">{method.label}</div>
                                <div className="text-xs font-normal text-slate-400">
                                    {method.description}
                                </div>
                            </div>

                            {isSelected && (
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="shrink-0 text-slate-900"
                                >
                                    <path d="M20 6 9 17l-5-5" />
                                </svg>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default function UpdatePaymentDrawer({
                                                isOpen,
                                                onClose,
                                                payment: paymentProp,
                                                onUpdatePayment,
                                            }) {
    const [isFeeSettled, setIsFeeSettled] = useState(false);
    const [overdueMethod, setOverdueMethod] = useState("");
    const [error, setError] = useState("");
    const [wasOpen, setWasOpen] = useState(false);
    const [displayedPayment, setDisplayedPayment] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // Reset the form each time the drawer opens. The last payment stays
    // displayed while closing so the slide-out animation doesn't go blank.
    if (isOpen !== wasOpen || (isOpen && paymentProp && paymentProp !== displayedPayment)) {
        setWasOpen(isOpen);
        if (isOpen && paymentProp) {
            setDisplayedPayment(paymentProp);
            setIsFeeSettled(false);
            setOverdueMethod(paymentProp.overdueMethod ?? "");
            setError("");
        }
        setIsConfirmOpen(false);
    }

    const payment = isOpen && paymentProp ? paymentProp : displayedPayment;

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (e) => {
            if (e.key === "Escape") onClose?.();
        };

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen, onClose]);

    const baseAmount = Number(payment?.baseAmount || 0);
    const overdueFee = Number(payment?.overdueFee || 0);
    const totalAmount = Number(payment?.totalAmount ?? baseAmount + overdueFee);
    const recordedAmountPaid = Number(payment?.amountPaid ?? totalAmount);
    const outstandingBalance = Math.max(totalAmount - recordedAmountPaid, 0);

    // Fee can only be settled when there is an overdue fee that is still unpaid.
    const hasUnsettledFee = overdueFee > 0 && outstandingBalance > 0;
    const isAlreadySettled = overdueFee > 0 && outstandingBalance === 0;

    const amountPaid = isFeeSettled ? totalAmount : recordedAmountPaid;
    // Once settled, nothing is left to pay on the overdue fee.
    const displayedOverdueFee = isFeeSettled || isAlreadySettled ? 0 : overdueFee;

    const handleSettleFee = () => {
        if (!hasUnsettledFee) return;

        if (isFeeSettled) {
            setIsFeeSettled(false);
            return;
        }

        if (!overdueMethod) {
            setError("Select a method before settling the fee.");
            return;
        }

        setError("");
        setIsFeeSettled(true);
    };

    const closeConfirm = useCallback(() => setIsConfirmOpen(false), []);

    // Save changes only asks for confirmation; the update happens on Confirm.
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!payment) return;
        setIsConfirmOpen(true);
    };

    const handleConfirmSave = () => {
        if (isFeeSettled) {
            onUpdatePayment?.({
                ...payment,
                amountPaid: Number(totalAmount.toFixed(2)),
                overdueMethod,
                paymentStatus: "PAID",
            });
        }

        setIsConfirmOpen(false);
        onClose?.();
    };

    return (
        <div
            aria-hidden={!isOpen}
            className={`fixed inset-0 z-50 transition-visibility duration-300 ${
                isOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
            }`}
        >
            {/* Subtle Backdrop */}
            <div
                onClick={() => onClose?.()}
                className={`fixed inset-0 bg-slate-950/35 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
                    isOpen ? "opacity-100" : "opacity-0"
                }`}
            />

            {/* Floating Rounded shadcn-style Sheet Drawer */}
            <aside
                role="dialog"
                aria-modal="true"
                aria-labelledby="update-payment-drawer-title"
                className={`fixed inset-y-2 right-2 flex w-[calc(100%-1.5rem)] max-w-sm flex-col rounded-2xl border border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isOpen ? "translate-x-0" : "translate-x-[calc(100%+1.5rem)]"
                }`}
            >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <h2
                                id="update-payment-drawer-title"
                                className="text-base font-semibold tracking-tight text-slate-950"
                            >
                                Update Payment
                            </h2>
                            {payment && (
                                <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                                    {formatPaymentId(payment.id)}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500">
                            Review the transaction and settle any overdue fee.
                        </p>
                    </div>
                </div>

                {/* Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
                >
                    <div className="space-y-4">
                        {/* Rental ID */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-payment-rental-id"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Rental ID
                            </label>
                            <input
                                id="update-payment-rental-id"
                                type="text"
                                value={formatRentalId(payment?.rentalId)}
                                disabled
                                className={disabledInputClass}
                            />
                        </div>

                        {/* Customer Name */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-payment-customer"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Customer Name
                            </label>
                            <input
                                id="update-payment-customer"
                                type="text"
                                value={payment?.customerName ?? ""}
                                disabled
                                className={disabledInputClass}
                            />
                        </div>

                        {/* Base Amount & Amount Paid */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="update-payment-base"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Base Amount
                                </label>
                                <input
                                    id="update-payment-base"
                                    type="text"
                                    value={formatCurrency(baseAmount)}
                                    disabled
                                    className={disabledInputClass}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="update-payment-paid"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Amount Paid
                                </label>
                                <input
                                    id="update-payment-paid"
                                    type="text"
                                    value={formatCurrency(amountPaid)}
                                    disabled
                                    className={disabledInputClass}
                                />
                            </div>
                        </div>

                        {/* Method */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Method
                            </label>
                            <PaymentMethodDropdown
                                value={payment?.paymentMethod ?? "Cash"}
                                onChange={() => {}}
                                disabled
                            />
                        </div>

                        {/* Overdue Fee + Settle Fee */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-payment-overdue"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Overdue Fee
                            </label>
                            <div className="flex gap-2.5">
                                <input
                                    id="update-payment-overdue"
                                    type="text"
                                    value={formatCurrency(displayedOverdueFee)}
                                    disabled
                                    className={`${disabledBaseClass} font-medium ${
                                        hasUnsettledFee && !isFeeSettled
                                            ? "text-rose-600"
                                            : "text-slate-500"
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={handleSettleFee}
                                    disabled={!hasUnsettledFee}
                                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors focus:ring-2 focus:outline-none ${
                                        !hasUnsettledFee
                                            ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                                            : isFeeSettled
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-500/20"
                                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-950/10"
                                    }`}
                                >
                                    {(isFeeSettled || isAlreadySettled) && (
                                        <svg
                                            width="14"
                                            height="14"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M20 6 9 17l-5-5" />
                                        </svg>
                                    )}
                                    {isFeeSettled || isAlreadySettled ? "Settled" : "Settle Fee"}
                                </button>
                            </div>
                        </div>

                        {/* Method for Overdue */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Method for Overdue
                            </label>
                            <PaymentMethodDropdown
                                value={overdueMethod}
                                onChange={(method) => {
                                    setOverdueMethod(method);
                                    setError("");
                                }}
                                disabled={!hasUnsettledFee || isFeeSettled}
                                invalid={Boolean(error)}
                                ariaDescribedBy={error ? "update-payment-overdue-method-error" : undefined}
                                placeholder={
                                    overdueFee > 0 ? "Select a method" : "No overdue fee"
                                }
                            />
                            <FieldError
                                id="update-payment-overdue-method-error"
                                message={error}
                            />
                        </div>

                        {/* Total Amount */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-payment-total"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Total Amount
                            </label>
                            <input
                                id="update-payment-total"
                                type="text"
                                value={formatCurrency(totalAmount)}
                                disabled
                                className={`${disabledBaseClass} font-semibold text-slate-900`}
                            />
                        </div>
                    </div>

                    {/* Centered Footer Actions */}
                    <div className="mt-6 flex items-center justify-center gap-3 pt-5">
                        <button
                            type="button"
                            onClick={() => onClose?.()}
                            className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg bg-blue-500 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                        >
                            Save changes
                        </button>
                    </div>
                </form>
            </aside>

            <ConfirmDialog
                isOpen={isOpen && isConfirmOpen}
                title="Save changes?"
                description={
                    isFeeSettled
                        ? `The overdue fee for ${formatPaymentId(payment?.id)} will be marked as settled.`
                        : `There are no changes to save for ${formatPaymentId(payment?.id)}.`
                }
                confirmLabel="Save changes"
                onConfirm={handleConfirmSave}
                onCancel={closeConfirm}
            >
                {isFeeSettled && (
                    <dl className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm tabular-nums">
                        <div className="flex justify-between">
                            <dt className="text-slate-500">Overdue fee</dt>
                            <dd className="font-medium text-slate-900">
                                {formatCurrency(overdueFee)} via {overdueMethod}
                            </dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-500">Amount paid</dt>
                            <dd className="font-medium text-slate-900">
                                {formatCurrency(recordedAmountPaid)} → {formatCurrency(totalAmount)}
                            </dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-slate-500">Status</dt>
                            <dd className="font-medium text-emerald-600">Paid</dd>
                        </div>
                    </dl>
                )}
            </ConfirmDialog>
        </div>
    );
}
