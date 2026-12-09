import { useState, useEffect } from "react";
import BikeDropdown from "./BikeDropdown.jsx";
import FieldError from "./FieldError.jsx";
import { fieldBorderClass } from "../utils/formStyles.js";
import { toFormErrors } from "../utils/api.js";
import { partsToIso } from "../utils/dates.js";
import {saveWithToast} from "../utils/saveWithToast.js";

// Fields that show their own error; server field names map onto them.
const inlineFields = ["customerName", "bikeId", "expectedReturnTimePart"];
const serverFieldMap = { expectedReturnDate: "expectedReturnTimePart" };

const formatManilaParts = (dateObj) => {
    const datePart = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        month: "short",
        day: "2-digit",
        year: "numeric",
    }).format(dateObj);

    const timePart = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    }).format(dateObj);

    return { datePart, timePart };
};

const createInitialForm = (bikes) => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    const rentalNow = formatManilaParts(now);
    const expectedLater = formatManilaParts(oneHourLater);

    return {
        customerName: "",
        bikeId: bikes[0]?.id ?? "",
        rentalDatePart: rentalNow.datePart,
        rentalTimePart: rentalNow.timePart,
        expectedReturnDatePart: expectedLater.datePart,
        expectedReturnTimePart: expectedLater.timePart,
    };
};

export default function AddRentalDrawer({
                                            isOpen,
                                            onClose,
                                            onAddRental,
                                            bikes = [],
                                        }) {
    const availableBikes = bikes.filter(
        (bike) => !bike.status || bike.status === "AVAILABLE"
    );

    const [formData, setFormData] = useState(() =>
        createInitialForm(availableBikes)
    );
    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) =>
            prev[field] || prev.form ? { ...prev, [field]: "", form: "" } : prev
        );
    };

    // Reset the form each time the drawer opens.
    const [openedFor, setOpenedFor] = useState(null);
    const openKey = isOpen;
    if (openKey !== openedFor) {
        setOpenedFor(openKey);
        if (isOpen) {
            setFormData(createInitialForm(availableBikes));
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

        // The API takes ISO date-times; the server works out the total from the bike's hourly rate.
        const rentalDate = partsToIso(formData.rentalDatePart, formData.rentalTimePart);
        const expectedReturnDate = partsToIso(
            formData.expectedReturnDatePart,
            formData.expectedReturnTimePart
        );

        const nextErrors = {};
        if (!formData.customerName.trim()) {
            nextErrors.customerName = "Enter a customer name.";
        }
        if (!formData.bikeId) nextErrors.bikeId = "Select a bike.";
        if (!formData.expectedReturnTimePart.trim()) {
            nextErrors.expectedReturnTimePart = "Enter the expected return time.";
        } else if (!expectedReturnDate) {
            nextErrors.expectedReturnTimePart = "Enter a time like 10:00 AM.";
        }
        if (!rentalDate) nextErrors.form = "Enter the rental time like 9:00 AM.";
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsSaving(true);
        try {
            const saving = onAddRental?.({
                customerName: formData.customerName.trim(),
                bikeId: Number(formData.bikeId),
                rentalDate,
                expectedReturnDate,
            });
            await saveWithToast(saving, {
                loading: "Creating rental…",
                success: (rental) =>
                    `${rental?.code ?? "Rental"} created for ${rental?.customerName ?? formData.customerName.trim()}.`,
                error: "Couldn't create the rental.",
            });
            onClose?.();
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
                aria-labelledby="add-rental-drawer-title"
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
                            id="add-rental-drawer-title"
                            className="text-base font-semibold tracking-tight text-slate-950"
                        >
                            New Rental
                        </h2>
                        <p className="text-xs text-slate-500">
                            Assign an available bike and schedule the return time.
                        </p>
                    </div>
                </div>

                {/* Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
                >
                    <div className="space-y-4">

                        {/* Customer Name */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="add-rental-customer"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Customer Name
                            </label>
                            <input
                                id="add-rental-customer"
                                type="text"
                                value={formData.customerName}
                                onChange={(e) =>
                                    updateField("customerName", e.target.value)
                                }
                                placeholder="e.g. Juan Dela Cruz"
                                aria-invalid={Boolean(errors.customerName)}
                                aria-describedby={errors.customerName ? "add-rental-customer-error" : undefined}
                                className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.customerName))}`}
                            />
                            <FieldError id="add-rental-customer-error" message={errors.customerName} />
                        </div>

                        {/* Bike ID Dropdown */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Bike ID
                            </label>
                            <BikeDropdown
                                value={formData.bikeId}
                                onChange={(bikeId) =>
                                    updateField("bikeId", bikeId)
                                }
                                bikes={availableBikes}
                                invalid={Boolean(errors.bikeId)}
                                ariaDescribedBy={errors.bikeId ? "add-rental-bike-error" : undefined}
                            />
                            <FieldError id="add-rental-bike-error" message={errors.bikeId} />
                        </div>

                        {/* Rental Date -> [Date (disabled)] [Time] */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="add-rental-date"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Rental Date
                            </label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <input
                                    id="add-rental-date"
                                    type="text"
                                    value={formData.rentalDatePart}
                                    disabled
                                    aria-label="Rental date"
                                    className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 tabular-nums focus:outline-none"
                                />
                                <input
                                    type="text"
                                    value={formData.rentalTimePart}
                                    onChange={(e) =>
                                        updateField("rentalTimePart", e.target.value)
                                    }
                                    placeholder="9:00:00 AM"
                                    aria-label="Rental time"
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 hover:border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Expected Return -> [Date] [Time] */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="add-expected-return-date"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Expected Return
                            </label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <input
                                    id="add-expected-return-date"
                                    type="text"
                                    value={formData.expectedReturnDatePart}
                                    disabled
                                    onChange={(e) =>
                                        updateField("expectedReturnDatePart", e.target.value)
                                    }
                                    placeholder="Dec 08, 2026"
                                    aria-label="Expected return date"
                                    className="h-10 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 tabular-nums focus:outline-none"
                                />
                                <input
                                    type="text"
                                    value={formData.expectedReturnTimePart}
                                    onChange={(e) =>
                                        updateField("expectedReturnTimePart", e.target.value)
                                    }
                                    placeholder="10:00:00 AM"
                                    aria-label="Expected return time"
                                    aria-invalid={Boolean(errors.expectedReturnTimePart)}
                                    aria-describedby={errors.expectedReturnTimePart ? "add-expected-return-error" : undefined}
                                    className={`h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.expectedReturnTimePart))}`}
                                />
                            </div>
                            <FieldError id="add-expected-return-error" message={errors.expectedReturnTimePart} />
                        </div>
                    </div>

                    <FieldError id="add-rental-form-error" message={errors.form} />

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
                            {isSaving ? "Saving…" : "Add rental"}
                        </button>
                    </div>
                </form>
            </aside>
        </div>
    );
}