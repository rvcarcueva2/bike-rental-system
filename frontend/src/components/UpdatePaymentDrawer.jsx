import {useState, useRef, useEffect, useCallback} from "react";
import ConfirmDialog from "./ConfirmDialog.jsx";
import FieldError from "./FieldError.jsx";
import {dropdownBorderClass} from "../utils/formStyles.js";
import {saveWithToast} from "../utils/saveWithToast.js";

const paymentMethods = [
    {value: "Cash", label: "Cash", description: "Over-the-counter cash payment"},
    {value: "Bank Transfer", label: "Bank Transfer", description: "Direct bank deposit or InstaPay"},
    {value: "GCash", label: "GCash", description: "E-wallet mobile transfer"},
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
                    <path d="m6 9 6 6 6-6"/>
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
                    <path d="m6 9 6 6 6-6"/>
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
                                    <path d="M20 6 9 17l-5-5"/>
                                </svg>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

const feeKinds = [
    {kind: "extension", label: "Extension Fee", methodLabel: "Method for Extension", noneLabel: "No extension fee"},
    {kind: "overdue", label: "Overdue Fee", methodLabel: "Method for Overdue", noneLabel: "No overdue fee"},
];

// Unpaid part of one fee (extension or overdue) on a payment.
const feeBalance = (payment, kind) =>
    Math.max(Number(payment?.[`${kind}Fee`] || 0) - Number(payment?.[`${kind}Paid`] || 0), 0);

const CheckIcon = () => (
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
        <path d="M20 6 9 17l-5-5"/>
    </svg>
);

// One fee row (amount + Settle Fee) and its method dropdown.
function FeeSection({
                        kind,
                        label,
                        methodLabel,
                        noneLabel,
                        fee,
                        balance,
                        isSettling,
                        method,
                        error,
                        onMethodChange,
                        onToggle
                    }) {
    const hasUnsettledFee = balance > 0;
    const isAlreadySettled = fee > 0 && balance === 0;
    // Shows what's left to pay on this fee: 0 once settled.
    const displayedFee = isSettling || isAlreadySettled ? 0 : balance;
    const errorId = `update-payment-${kind}-method-error`;

    return (
        // A divider above each fee keeps the extension and overdue blocks apart.
        <div className="space-y-4 border-t border-slate-200 pt-4">
            <div className="space-y-1.5">
                <label
                    htmlFor={`update-payment-${kind}`}
                    className="block text-sm font-medium leading-none text-slate-900"
                >
                    {label}
                </label>
                <div className="flex gap-2.5">
                    <input
                        id={`update-payment-${kind}`}
                        type="text"
                        value={formatCurrency(displayedFee)}
                        disabled
                        className={`${disabledBaseClass} font-medium ${
                            hasUnsettledFee && !isSettling ? "text-rose-600" : "text-slate-500"
                        }`}
                    />
                    <button
                        type="button"
                        onClick={onToggle}
                        disabled={!hasUnsettledFee}
                        aria-label={`${isSettling || isAlreadySettled ? "Settled" : "Settle"} ${label.toLowerCase()}`}
                        className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors focus:ring-2 focus:outline-none ${
                            !hasUnsettledFee
                                ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                                : isSettling
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-500/20"
                                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-950/10"
                        }`}
                    >
                        {(isSettling || isAlreadySettled) && <CheckIcon/>}
                        {isSettling || isAlreadySettled ? "Settled" : "Settle Fee"}
                    </button>
                </div>
            </div>

            <div className="space-y-1.5">
                <label className="block text-sm font-medium leading-none text-slate-900">
                    {methodLabel}
                </label>
                <PaymentMethodDropdown
                    value={method}
                    onChange={onMethodChange}
                    disabled={!hasUnsettledFee || isSettling}
                    invalid={Boolean(error)}
                    ariaDescribedBy={error ? errorId : undefined}
                    placeholder={fee > 0 ? "Select a method" : noneLabel}
                />
                <FieldError id={errorId} message={error}/>
            </div>
        </div>
    );
}

const noFees = {extension: "", overdue: ""};
const notSettling = {extension: false, overdue: false};

export default function UpdatePaymentDrawer({
                                                isOpen,
                                                onClose,
                                                payment: paymentProp,
                                                // (paymentId, "extension" | "overdue", method) => Promise
                                                onSettleFee,
                                                // Given when the drawer is opened from Process Return:
                                                // the main button becomes Complete.
                                                onComplete,
                                            }) {
    const isCompleteMode = Boolean(onComplete);
    // Per fee: picked "Settle Fee" (saved on confirm), the method, and any error.
    const [settling, setSettling] = useState(notSettling);
    const [methods, setMethods] = useState(noFees);
    const [errors, setErrors] = useState(noFees);
    const [completeError, setCompleteError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [wasOpen, setWasOpen] = useState(false);
    const [displayedPayment, setDisplayedPayment] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // Reset the form each time the drawer opens. The last payment stays
    // displayed while closing so the slide-out animation doesn't go blank.
    if (isOpen !== wasOpen || (isOpen && paymentProp && paymentProp !== displayedPayment)) {
        // Fresh data for the payment already shown (e.g. after a fee was settled) keeps any error on screen.
        const isRefresh = wasOpen && isOpen && displayedPayment?.id === paymentProp?.id;
        setWasOpen(isOpen);
        if (isOpen && paymentProp) {
            setDisplayedPayment(paymentProp);
            setSettling(notSettling);
            setMethods({
                extension: paymentProp.extensionMethod ?? "",
                overdue: paymentProp.overdueMethod ?? "",
            });
            if (!isRefresh) {
                setErrors(noFees);
                setCompleteError("");
            }
            setIsSaving(false);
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
    const totalAmount = Number(payment?.totalAmount || 0);
    const recordedAmountPaid = Number(payment?.amountPaid || 0);
    const balances = {
        extension: feeBalance(payment, "extension"),
        overdue: feeBalance(payment, "overdue"),
    };

    // Settling a fee adds what's left of it to the amount paid.
    const settledNow = feeKinds
        .filter(({kind}) => settling[kind])
        .reduce((sum, {kind}) => sum + balances[kind], 0);
    const amountPaid = recordedAmountPaid + settledNow;
    const remaining = Math.max(totalAmount - amountPaid, 0);
    const isSettlingAny = settling.extension || settling.overdue;
    const unsettledFees = feeKinds.filter(({kind}) => balances[kind] > 0 && !settling[kind]);

    // Complete needs nothing left to pay: already Paid, or the fees are being settled now.
    const canComplete = remaining === 0;

    const handleToggle = (kind) => {
        if (balances[kind] <= 0) return;
        if (settling[kind]) {
            setSettling((prev) => ({...prev, [kind]: false}));
            return;
        }
        if (!methods[kind]) {
            setErrors((prev) => ({...prev, [kind]: "Select a method before settling the fee."}));
            return;
        }
        setErrors((prev) => ({...prev, [kind]: ""}));
        setSettling((prev) => ({...prev, [kind]: true}));
    };

    const handleMethodChange = (kind, method) => {
        setMethods((prev) => ({...prev, [kind]: method}));
        setErrors((prev) => ({...prev, [kind]: ""}));
    };

    const closeConfirm = useCallback(() => setIsConfirmOpen(false), []);

    // Save changes / Complete only asks for confirmation; the update happens on Confirm.
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!payment) return;
        setIsConfirmOpen(true);
    };

    // The methods of the fees picked for settling, e.g. { extension: "Cash", overdue: null }.
    const pickedMethods = () => ({
        extension: settling.extension ? methods.extension : null,
        overdue: settling.overdue ? methods.overdue : null,
    });

    const handleConfirmSave = async () => {
        if (isSaving) return;
        setIsConfirmOpen(false);

        if (isCompleteMode) {
            setIsSaving(true);
            setCompleteError("");
            const code = formatRentalId(payment.rentalId);
            try {
                // The page settles the picked fees first, then marks the rental Completed.
                await saveWithToast(onComplete(payment, pickedMethods()), {
                    loading: `Completing ${code}…`,
                    success: `${code} completed. Its bike is available again.`,
                    error: `Couldn't complete ${code}.`,
                });
                onClose?.();
            } catch (err) {
                setSettling(notSettling);
                setCompleteError(err.message);
            } finally {
                setIsSaving(false);
            }
            return;
        }

        if (!isSettlingAny) {
            onClose?.();
            return;
        }

        setIsSaving(true);
        let current = null;
        const settled = feeKinds.filter(({kind}) => settling[kind]);
        const feeNames = settled.map(({label}) => label.toLowerCase()).join(" and ");
        const code = formatPaymentId(payment.id);
        try {
            // Each settled fee is added to Amount Paid on the server; one toast follows them all.
            const settleAll = async () => {
                for (const {kind} of settled) {
                    current = kind;
                    await onSettleFee?.(payment.id, kind, methods[kind]);
                }
            };
            await saveWithToast(settleAll(), {
                loading: `Settling the ${feeNames}…`,
                success: `${code}: ${feeNames} settled. Amount paid is now ${formatCurrency(amountPaid)}.`,
                error: `Couldn't settle the ${feeNames}.`,
            });
            onClose?.();
        } catch (err) {
            // Server errors (e.g. fee already settled) show under that fee's method.
            setSettling(notSettling);
            setErrors((prev) => ({...prev, [current]: err.message}));
        } finally {
            setIsSaving(false);
        }
    };

    const confirmDetails = isSettlingAny && (
        <dl className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm tabular-nums">
            {feeKinds
                .filter(({kind}) => settling[kind])
                .map(({kind, label}) => (
                    <div key={kind} className="flex justify-between">
                        <dt className="text-slate-500">{label}</dt>
                        <dd className="font-medium text-slate-900">
                            {formatCurrency(balances[kind])} via {methods[kind]}
                        </dd>
                    </div>
                ))}
            <div className="flex justify-between">
                <dt className="text-slate-500">Amount paid</dt>
                <dd className="font-medium text-slate-900">
                    {formatCurrency(recordedAmountPaid)} → {formatCurrency(amountPaid)}
                </dd>
            </div>
            <div className="flex justify-between">
                <dt className="text-slate-500">Status</dt>
                <dd className={`font-medium ${remaining === 0 ? "text-emerald-600" : "text-amber-600"}`}>
                    {remaining === 0 ? "Paid" : "Partial"}
                </dd>
            </div>
        </dl>
    );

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
                                <span
                                    className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                                    {formatPaymentId(payment.id)}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500">
                            {isCompleteMode
                                ? "Settle any extension or overdue fee, then complete the rental."
                                : "Review the transaction and settle any extension or overdue fee."}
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
                        <div className="grid grid-cols-1 gap-3">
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


                        </div>

                        {/* Method */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Method
                            </label>
                            <PaymentMethodDropdown
                                value={payment?.paymentMethod ?? "Cash"}
                                onChange={() => {
                                }}
                                disabled
                            />
                        </div>

                        {/* Extension Fee and Overdue Fee, each with Settle Fee and its method */}
                        {feeKinds.map((feeKind) => (
                            <FeeSection
                                key={feeKind.kind}
                                {...feeKind}
                                fee={Number(payment?.[`${feeKind.kind}Fee`] || 0)}
                                balance={balances[feeKind.kind]}
                                isSettling={settling[feeKind.kind]}
                                method={methods[feeKind.kind]}
                                error={errors[feeKind.kind]}
                                onMethodChange={(method) => handleMethodChange(feeKind.kind, method)}
                                onToggle={() => handleToggle(feeKind.kind)}
                            />
                        ))}

                        {/* Amount Paid & Total Amount */}
                        <div className="space-y-4 border-t border-slate-200 pt-4">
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
                        <div className="space-y-1.5 ">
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

                    <FieldError id="update-payment-complete-error" message={completeError}/>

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
                            disabled={isSaving || (isCompleteMode && !canComplete)}
                            aria-describedby={
                                isCompleteMode && !canComplete ? "update-payment-complete-hint" : undefined
                            }
                            className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 disabled:hover:bg-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                        >
                            {isSaving ? "Saving…" : isCompleteMode ? "Complete" : "Save changes"}
                        </button>
                    </div>
                    {isCompleteMode && !canComplete && (
                        <p id="update-payment-complete-hint" className="mt-3 text-center text-xs text-slate-500">
                            {unsettledFees.length > 0
                                ? `Settle the ${unsettledFees
                                    .map(({label}) => label.toLowerCase())
                                    .join(" and ")} to complete this rental.`
                                : "This rental isn't fully paid yet."}
                        </p>
                    )}
                </form>
            </aside>

            <ConfirmDialog
                isOpen={isOpen && isConfirmOpen}
                title={isCompleteMode ? "Complete rental?" : "Save changes?"}
                description={
                    isCompleteMode
                        ? `${formatRentalId(payment?.rentalId)} will be marked Completed and its bike becomes Available.`
                        : isSettlingAny
                            ? `The picked fees for ${formatPaymentId(payment?.id)} will be marked as settled.`
                            : `There are no changes to save for ${formatPaymentId(payment?.id)}.`
                }
                confirmLabel={isCompleteMode ? "Complete" : "Save changes"}
                onConfirm={handleConfirmSave}
                onCancel={closeConfirm}
            >
                {confirmDetails}
            </ConfirmDialog>
        </div>
    );
}
