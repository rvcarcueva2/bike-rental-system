import {useState, useRef, useEffect, useMemo} from "react";
import FieldError from "./FieldError.jsx";
import {fieldBorderClass, dropdownBorderClass} from "../utils/formStyles.js";

const paymentMethods = [
    {value: "Cash", label: "Cash", description: "Over-the-counter cash payment"},
    {value: "Bank Transfer", label: "Bank Transfer", description: "Direct bank deposit or InstaPay"},
    {value: "GCash", label: "GCash", description: "E-wallet mobile transfer"},
];

const formatRentalCode = (id) => `RNT-${String(id).padStart(4, "0")}`;
// "ACTIVE" -> "Active"
const formatStatus = (status) =>
    status ? status.charAt(0) + status.slice(1).toLowerCase() : "";
const formatBikeCode = (id) =>
    typeof id === "string" && id.startsWith("BK-")
        ? id
        : `BK-${String(id).padStart(3, "0")}`;

function RentalSearchDropdown({value, onChange, rentals = [], invalid = false}) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    const selectedRental = rentals.find((r) => Number(r.id) === Number(value));

    useEffect(() => {
        if (!isOpen) return;

        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 50);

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
            clearTimeout(timer);
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const filteredRentals = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return rentals;

        return rentals.filter((rental) => {
            const code = formatRentalCode(rental.id).toLowerCase();
            const bikeCode = formatBikeCode(rental.bikeId).toLowerCase();
            return (
                code.includes(q) ||
                bikeCode.includes(q) ||
                String(rental.customerName || "").toLowerCase().includes(q) ||
                String(rental.bikeName || "").toLowerCase().includes(q)
            );
        });
    }, [rentals, search]);

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                aria-invalid={invalid || undefined}
                className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3.5 text-sm transition-all duration-200 ease-out ${dropdownBorderClass(
                    isOpen,
                    invalid
                )}`}
            >
                <span
                    className={`truncate ${
                        selectedRental ? "font-medium text-slate-900" : "text-slate-400"
                    }`}
                >
                    {selectedRental
                        ? `${formatRentalCode(selectedRental.id)}`
                        : "Choose a Rental ID"}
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
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ease-out ${
                        isOpen ? "rotate-180 text-slate-700" : ""
                    }`}
                >
                    <path d="m6 9 6 6 6-6"/>
                </svg>
            </button>

            <div
                role="listbox"
                className={`absolute left-0 z-50 mt-1.5 w-full origin-top rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-lg transition-all duration-150 ease-out ${
                    isOpen
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                }`}
            >
                {/* Search Input */}
                <div className="relative mb-1.5">
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400"
                    >
                        <circle cx="11" cy="11" r="8"/>
                        <path d="m21 21-4.3-4.3"/>
                    </svg>
                    <input
                        ref={inputRef}
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search rental ID, customer, or bike..."
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
                    />
                </div>

                {/* Matching Options */}
                <div className="max-h-52 space-y-0.5 overflow-y-auto">
                    {filteredRentals.length === 0 ? (
                        <div className="px-3 py-2.5 text-center text-xs text-slate-400">
                            No matching rentals found.
                        </div>
                    ) : (
                        filteredRentals.map((rental) => {
                            const isSelected = Number(rental.id) === Number(value);
                            const hours = Number(rental.hours || 1);
                            const rate = Number(rental.hourlyRate || 0);

                            return (
                                <button
                                    key={rental.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                        onChange(rental);
                                        setIsOpen(false);
                                        setSearch("");
                                    }}
                                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                                        isSelected
                                            ? "bg-slate-100 font-medium text-slate-900"
                                            : "text-slate-700 hover:bg-slate-50"
                                    }`}
                                >
                                    <div className="min-w-0 pr-2">
                                        <div className="truncate leading-snug tabular-nums">
                                            {formatRentalCode(rental.id)} • {formatStatus(rental.status)}
                                        </div>
                                        <div className="truncate text-xs font-normal text-slate-400 tabular-nums">
                                            {rental.customerName} • {formatBikeCode(rental.bikeId)} ({hours}h ×
                                            ₱{rate.toFixed(0)}/hr)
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
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

function PaymentMethodDropdown({value, onChange}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedMethod =
        paymentMethods.find((m) => m.value === value) || paymentMethods[0];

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

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3.5 text-sm transition-all duration-200 ease-out ${
                    isOpen
                        ? "border-slate-900 ring-2 ring-slate-950/10"
                        : "border-slate-200 hover:border-slate-300"
                }`}
            >
                <span className="font-medium text-slate-900">
                    {selectedMethod.label}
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

const computeBaseFromRental = (rental) => {
    if (!rental) return 0;
    const rate = Number(rental.hourlyRate);
    const hours = Number(rental.hours);
    if (!Number.isNaN(rate) && !Number.isNaN(hours) && rate > 0 && hours > 0) {
        return Number((rate * hours).toFixed(2));
    }
    return Number(rental.baseAmount ?? rental.totalAmount ?? 0);
};

const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const disabledInputClass =
    "h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-500 tabular-nums focus:outline-none";

const getPaymentStatus = (paid, total) => {
    if (paid >= total) return "PAID";
    if (paid > 0) return "PARTIAL";
    return "UNPAID";
};

// The form opens empty; picking a rental fills in its customer and amounts.
const emptyForm = {
    rentalId: "",
    customerName: "",
    baseAmount: "",
    overdueFee: 0,
    amountPaid: "",
};

const formFromRental = (rental) => ({
    rentalId: rental.id,
    customerName: rental.customerName ?? "",
    baseAmount: computeBaseFromRental(rental),
    overdueFee: Number(rental.overdueFee || 0),
});

export default function AddPaymentDrawer({
                                             isOpen,
                                             onClose,
                                             onConfirmPayment,
                                             rentals = [],
                                         }) {
    // Only Pending rentals still need their upfront payment recorded.
    const payableRentals = rentals.filter((rental) => rental.status === "PENDING");

    const [formData, setFormData] = useState(emptyForm);
    const [paymentMethod, setPaymentMethod] = useState("Cash");
    const [errors, setErrors] = useState({});
    const [wasOpen, setWasOpen] = useState(false);

    // Reset the form each time the drawer opens.
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setFormData(emptyForm);
            setPaymentMethod("Cash");
            setErrors({});
        }
    }

    const clearError = (field) =>
        setErrors((prev) => (prev[field] ? {...prev, [field]: ""} : prev));

    const updateField = (field, value) => {
        setFormData((prev) => ({...prev, [field]: value}));
        clearError(field);
    };

    // Overdue fees aren't entered here; any fee already on the rental is carried
    // into the total so it can be settled later from Update Payment.
    const totalAmount = Number(formData.baseAmount || 0) + Number(formData.overdueFee || 0);

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (e) => {
            if (e.key === "Escape") onClose?.();
        };

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen, onClose]);

    const handleSelectRental = (rental) => {
        // Keep whatever was already typed in Amount Paid.
        setFormData((prev) => ({ ...prev, ...formFromRental(rental) }));
        setErrors({});
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const paid = Number(formData.amountPaid);

        const nextErrors = {};
        if (!formData.rentalId) nextErrors.rentalId = "Select a rental transaction.";
        if (!formData.customerName.trim()) nextErrors.customerName = "Enter a customer name.";
        if (formData.amountPaid === "" || Number.isNaN(paid) || paid < 0) {
            nextErrors.amountPaid = "Enter a valid amount.";
        } else if (formData.rentalId && paid > totalAmount) {
            nextErrors.amountPaid = `Can't exceed ${formatCurrency(totalAmount)}.`;
        }
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        const matchedRental = payableRentals.find(
            (r) => Number(r.id) === Number(formData.rentalId)
        );

        onConfirmPayment?.({
            rentalId: Number(formData.rentalId),
            bikeId: matchedRental?.bikeId ?? null,
            customerName: formData.customerName.trim(),
            baseAmount: Number(Number(formData.baseAmount).toFixed(2)),
            overdueFee: Number(Number(formData.overdueFee).toFixed(2)),
            totalAmount: Number(totalAmount.toFixed(2)),
            amountPaid: Number(paid.toFixed(2)),
            paymentMethod,
            paymentStatus: getPaymentStatus(paid, totalAmount),
            paidAt: new Intl.DateTimeFormat("en-US", {
                timeZone: "Asia/Manila",
                month: "short",
                day: "2-digit",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
            }).format(new Date()),
        });

        onClose?.();
    };

    return (
        <div
            aria-hidden={!isOpen}
            className={`fixed inset-0 z-50 transition-visibility duration-300 ${
                isOpen
                    ? "visible pointer-events-auto"
                    : "invisible pointer-events-none"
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
                aria-labelledby="add-payment-drawer-title"
                className={`fixed inset-y-2 right-2 flex w-[calc(100%-1.5rem)] max-w-sm flex-col rounded-2xl border border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isOpen
                        ? "translate-x-0"
                        : "translate-x-[calc(100%+1.5rem)]"
                }`}
            >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                    <div className="space-y-1">
                        <h2
                            id="add-payment-drawer-title"
                            className="text-base font-semibold tracking-tight text-slate-950"
                        >
                            Record Payment
                        </h2>
                        <p className="text-xs text-slate-500">
                            Record the upfront rental payment for a transaction.
                        </p>
                    </div>
                </div>

                {/* Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
                >
                    <div className="space-y-4">
                        {/* Rental ID Search Dropdown */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Rental ID
                            </label>
                            <RentalSearchDropdown
                                value={formData.rentalId}
                                onChange={handleSelectRental}
                                rentals={payableRentals}
                                invalid={Boolean(errors.rentalId)}
                            />
                            <FieldError id="payment-rental-error" message={errors.rentalId}/>
                        </div>

                        {/* Customer Name */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="payment-customer"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Customer Name
                            </label>
                            <input
                                id="payment-customer"
                                type="text"
                                value={formData.customerName}
                                onChange={(e) => updateField("customerName", e.target.value)}
                                placeholder="e.g. Juan Dela Cruz"
                                aria-invalid={Boolean(errors.customerName)}
                                aria-describedby={errors.customerName ? "payment-customer-error" : undefined}
                                className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.customerName))}`}
                            />
                            <FieldError id="payment-customer-error" message={errors.customerName}/>
                        </div>

                        {/* Base Amount & Amount Paid */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="payment-base-amount"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Base Amount
                                </label>
                                <input
                                    id="payment-base-amount"
                                    type="text"
                                    value={formData.rentalId ? formatCurrency(formData.baseAmount) : ""}
                                    placeholder="₱0.00"
                                    disabled
                                    className={disabledInputClass}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="payment-amount-paid"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Amount Paid (₱)
                                </label>
                                <input
                                    id="payment-amount-paid"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formData.amountPaid}
                                    onChange={(e) => updateField("amountPaid", e.target.value)}
                                    placeholder="0.00"
                                    aria-invalid={Boolean(errors.amountPaid)}
                                    aria-describedby={errors.amountPaid ? "payment-amount-paid-error" : undefined}
                                    className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.amountPaid))}`}
                                />
                                <FieldError id="payment-amount-paid-error" message={errors.amountPaid}/>
                            </div>
                        </div>

                        {/* Method */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Method
                            </label>
                            <PaymentMethodDropdown
                                value={paymentMethod}
                                onChange={setPaymentMethod}
                            />
                        </div>

                        {/* Total Amount */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="payment-total-amount"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Total Amount
                            </label>
                            <input
                                id="payment-total-amount"
                                type="text"
                                value={formData.rentalId ? formatCurrency(totalAmount) : ""}
                                placeholder="₱0.00"
                                disabled
                                className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none"
                            />
                            {Number(formData.overdueFee) > 0 && (
                                <p className="text-xs text-slate-500">
                                    Includes {formatCurrency(formData.overdueFee)} overdue fee, settled from Update
                                    Payment.
                                </p>
                            )}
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
                            Confirm
                        </button>
                    </div>
                </form>
            </aside>
        </div>
    );
}
