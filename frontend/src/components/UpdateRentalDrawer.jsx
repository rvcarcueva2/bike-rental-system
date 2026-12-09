import { useState, useRef, useEffect } from "react";
import FieldError from "./FieldError.jsx";
import BikeDropdown from "./BikeDropdown.jsx";
import { toFormErrors } from "../utils/api.js";
import { isoToParts, partsToIso } from "../utils/dates.js";
import {saveWithToast} from "../utils/saveWithToast.js";

// Fields that show their own error; server field names map onto them.
const inlineFields = ["customerName", "bikeId", "expectedReturn"];
const serverFieldMap = { expectedReturnDate: "expectedReturn" };

// Statuses a person can pick. Overdue is set by the server when a rental runs late,
// and Completed through Process Return, so they're shown but not offered.
const statusOptions = [
    { value: "PENDING", label: "Pending", dot: "bg-amber-500" },
    { value: "ACTIVE", label: "Active", dot: "bg-blue-500" },
    { value: "RETURNED", label: "Returned", dot: "bg-orange-500" },
];
const allStatuses = [
    ...statusOptions,
    { value: "OVERDUE", label: "Overdue", dot: "bg-red-500" },
    { value: "COMPLETED", label: "Completed", dot: "bg-emerald-500" },
];

function StatusDropdown({ value, onChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedStatus =
        allStatuses.find((opt) => opt.value === value) || statusOptions[0];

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
                <span className="flex items-center gap-2 font-medium text-slate-900">
                    <span className={`size-1.5 rounded-full ${selectedStatus.dot}`} />
                    {selectedStatus.label}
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
                {statusOptions.map((option) => {
                    const isSelected = option.value === value;

                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                                onChange(option.value);
                                setIsOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                                isSelected
                                    ? "bg-slate-100 font-medium text-slate-900"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                        >
                            <span className="flex items-center gap-2">
                                <span className={`size-1.5 rounded-full ${option.dot}`} />
                                {option.label}
                            </span>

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

const formatRentalId = (id) =>
    id !== undefined && id !== null ? `RNT-${String(id).padStart(4, "0")}` : "";

// Current Manila date/time split into the drawer's date ("Dec 08, 2026") and time ("9:05:12 AM") parts.
const formatManilaParts = (dateObj) => ({
    datePart: new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        month: "short",
        day: "2-digit",
        year: "numeric",
    }).format(dateObj),
    timePart: new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    }).format(dateObj),
});

const emptyForm = {
    rentalId: "",
    customerName: "",
    bikeId: "",
    rentalDatePart: "",
    rentalTimePart: "",
    expectedReturnDatePart: "",
    expectedReturnTimePart: "",
    actualReturnDatePart: "",
    actualReturnTimePart: "",
    status: "",
};

export default function UpdateRentalDrawer({
                                               isOpen,
                                               onClose,
                                               rental,
                                               onUpdateRental,
                                               onProcessReturn,
                                               // Open with Returned already picked (and Actual Return set to now).
                                               startReturn = false,
                                               bikes = [],
                                           }) {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    // Picking Returned turns Save changes into Process Return, which saves the
    // return and then opens the rental's payment so it can be completed.
    const isProcessingReturn = formData.status === "RETURNED";

    // Only available bikes can be assigned; the rental's current bike stays
    // listed so the existing assignment is still shown and selectable.
    const bikeOptions = bikes.filter(
        (bike) =>
            !bike.status ||
            bike.status === "AVAILABLE" ||
            Number(bike.id) === Number(rental?.bikeId)
    );

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
    };

    const handleStatusChange = (status) => {
        setFormData((prev) => {
            if (status === prev.status) return prev;

            // Marking as returned stamps the Actual Return with the current date/time.
            if (status === "RETURNED") {
                const now = formatManilaParts(new Date());
                return {
                    ...prev,
                    status,
                    actualReturnDatePart: now.datePart,
                    actualReturnTimePart: now.timePart,
                };
            }

            // Switching away from Returned undoes the stamp and restores the
            // rental's saved Actual Return (blank if it had none).
            if (prev.status === "RETURNED") {
                const saved = isoToParts(
                    rental?.actualReturnDate ?? rental?.actualReturn
                );
                return {
                    ...prev,
                    status,
                    actualReturnDatePart: saved.date,
                    actualReturnTimePart: saved.time,
                };
            }

            return { ...prev, status };
        });
    };

    // Load the rental into the form each time the drawer opens (or a different rental is opened).
    const [openedFor, setOpenedFor] = useState(null);
    const openKey = isOpen ? rental : null;
    if (openKey !== openedFor) {
        setOpenedFor(openKey);
        if (isOpen && rental) {
            const rentalDT = isoToParts(rental.rentalDate);
            const expectedDT = isoToParts(
                rental.expectedReturnDate ?? rental.expectedReturn
            );
            const savedActual = isoToParts(
                rental.actualReturnDate ?? rental.actualReturn
            );
            const now = formatManilaParts(new Date());
            const actualDT =
                startReturn && !savedActual.date
                    ? { date: now.datePart, time: now.timePart }
                    : savedActual;

            setFormData({
                rentalId: formatRentalId(rental.id),
                customerName: rental.customerName ?? "",
                bikeId: rental.bikeId ?? "",
                rentalDatePart: rentalDT.date,
                rentalTimePart: rentalDT.time,
                expectedReturnDatePart: expectedDT.date,
                expectedReturnTimePart: expectedDT.time,
                actualReturnDatePart: actualDT.date,
                actualReturnTimePart: actualDT.time,
                status: startReturn ? "RETURNED" : rental.status ?? "PENDING",
            });
            setErrors({});
            setIsSaving(false);
        }
    }

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (e) => {
            if (e.key === "Escape") onClose?.();
        };

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen, onClose]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!rental) return;

        const expectedReturnDate = partsToIso(
            formData.expectedReturnDatePart,
            formData.expectedReturnTimePart
        );
        const hasActual = Boolean(
            formData.actualReturnDatePart.trim() || formData.actualReturnTimePart.trim()
        );
        const actualReturnDate = hasActual
            ? partsToIso(formData.actualReturnDatePart, formData.actualReturnTimePart)
            : null;

        const nextErrors = {};
        if (!formData.customerName.trim()) {
            nextErrors.customerName = "Customer name is missing.";
        }
        if (!formData.bikeId) nextErrors.bikeId = "Select a bike.";
        if (!formData.expectedReturnDatePart.trim()) {
            nextErrors.expectedReturn = "Expected return date is missing.";
        } else if (!expectedReturnDate) {
            nextErrors.expectedReturn = "Enter the date like Dec 08, 2026 and the time like 10:00 AM.";
        }
        if (hasActual && !actualReturnDate) {
            nextErrors.form = "Enter the actual return like Dec 08, 2026 and 10:00 AM.";
        }
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsSaving(true);
        try {
            // Rental date can't be edited here, so the saved value is sent back unchanged.
            // Returned/Completed with no actual return gets the current time from the server.
            const update = {
                id: rental.id,
                bikeId: Number(formData.bikeId),
                customerName: formData.customerName.trim(),
                rentalDate: rental.rentalDate,
                expectedReturnDate,
                actualReturnDate,
                status: formData.status,
            };
            // Process Return: the page saves the return, closes this drawer and opens the payment.
            const code = formatRentalId(rental.id);
            if (isProcessingReturn) {
                await saveWithToast(onProcessReturn?.(update), {
                    loading: `Processing the return of ${code}…`,
                    success: `${code} returned. Settle any fees to complete it.`,
                    error: `Couldn't process the return of ${code}.`,
                });
            } else {
                await saveWithToast(onUpdateRental?.(update), {
                    loading: `Saving ${code}…`,
                    success: `${code} updated.`,
                    error: `Couldn't update ${code}.`,
                });
                onClose?.();
            }
        } catch (err) {
            setErrors(toFormErrors(err, inlineFields, serverFieldMap));
        } finally {
            setIsSaving(false);
        }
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
                aria-labelledby="update-rental-drawer-title"
                className={`fixed inset-y-2 right-2 flex w-[calc(100%-1.5rem)] max-w-sm flex-col rounded-2xl border border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isOpen ? "translate-x-0" : "translate-x-[calc(100%+1.5rem)]"
                }`}
            >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <h2
                                id="update-rental-drawer-title"
                                className="text-base font-semibold tracking-tight text-slate-950"
                            >
                                Update Rental
                            </h2>
                            {formData.rentalId && (
                                <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                                    {formData.rentalId}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500">
                            Update rental schedule, return timestamps, or transaction status.
                        </p>
                    </div>
                </div>

                {/* Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
                >
                    <div className="space-y-4">

                        {/* Rental ID & Bike ID */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="update-rental-id"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Rental ID
                                </label>
                                <input
                                    id="update-rental-id"
                                    type="text"
                                    value={formData.rentalId}
                                    disabled
                                    className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-500 tabular-nums focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="update-rental-bike-id"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Bike ID
                                </label>
                                <BikeDropdown
                                    id="update-rental-bike-id"
                                    value={formData.bikeId}
                                    onChange={(bikeId) => updateField("bikeId", bikeId)}
                                    bikes={bikeOptions}
                                    currentBikeId={rental?.bikeId}
                                    invalid={Boolean(errors.bikeId)}
                                    ariaDescribedBy={errors.bikeId ? "update-rental-bike-id-error" : undefined}
                                    menuClassName="right-0 w-72"
                                />
                                <FieldError id="update-rental-bike-id-error" message={errors.bikeId} />
                            </div>
                        </div>

                        {/* Customer Name */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-rental-customer"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Customer Name
                            </label>
                            <input
                                id="update-rental-customer"
                                type="text"
                                value={formData.customerName}
                                disabled
                                onChange={(e) =>
                                    updateField("customerName", e.target.value)
                                }
                                placeholder="e.g. Juan Dela Cruz"
                                className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-500 tabular-nums focus:outline-none"
                            />
                            <FieldError id="update-rental-customer-error" message={errors.customerName} />
                        </div>

                        {/* Rental Date (Disabled) -> [Date] [Time] */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-rental-date"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Rental Date
                            </label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <input
                                    id="update-rental-date"
                                    type="text"
                                    value={formData.rentalDatePart}
                                    disabled
                                    aria-label="Rental date"
                                    className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 tabular-nums focus:outline-none"
                                />
                                <input
                                    type="text"
                                    value={formData.rentalTimePart}
                                    disabled
                                    aria-label="Rental time"
                                    className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 tabular-nums focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Expected Return -> [Date] [Time] */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-expected-return-date"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Expected Return
                            </label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <input
                                    id="update-expected-return-date"
                                    type="text"
                                    value={formData.expectedReturnDatePart}
                                    disabled
                                    onChange={(e) =>
                                        updateField("expectedReturnDatePart", e.target.value)
                                    }
                                    placeholder="Date"
                                    aria-label="Expected return date"
                                    className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-500 tabular-nums focus:outline-none"
                                />
                                <input
                                    type="text"
                                    value={formData.expectedReturnTimePart}
                                    onChange={(e) =>
                                        updateField("expectedReturnTimePart", e.target.value)
                                    }
                                    placeholder="9:00:00 AM"
                                    aria-label="Expected return time"
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 hover:border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                                />
                            </div>
                            <FieldError id="update-expected-return-error" message={errors.expectedReturn} />
                        </div>

                        {/* Actual Return -> [Date] [Time] */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="update-actual-return-date"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Actual Return
                            </label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <input
                                    id="update-actual-return-date"
                                    type="text"
                                    value={formData.actualReturnDatePart}
                                    onChange={(e) =>
                                        updateField("actualReturnDatePart", e.target.value)
                                    }
                                    placeholder="Not returned"
                                    aria-label="Actual return date"
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 hover:border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                                />
                                <input
                                    type="text"
                                    value={formData.actualReturnTimePart}
                                    onChange={(e) =>
                                        updateField("actualReturnTimePart", e.target.value)
                                    }
                                    placeholder="--:--:-- --"
                                    aria-label="Actual return time"
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 hover:border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Status Dropdown */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Status
                            </label>
                            <StatusDropdown
                                value={formData.status}
                                onChange={handleStatusChange}
                            />
                        </div>
                    </div>

                    <FieldError id="update-rental-form-error" message={errors.form} />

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
                            disabled={isSaving}
                            className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                        >
                            {isSaving
                                ? "Saving…"
                                : isProcessingReturn
                                    ? "Process Return"
                                    : "Save changes"}
                        </button>
                    </div>
                </form>
            </aside>
        </div>
    );
}