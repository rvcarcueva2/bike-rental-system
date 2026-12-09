import {useState, useRef, useEffect} from "react";
import FieldError from "./FieldError.jsx";
import { fieldBorderClass, dropdownBorderClass } from "../utils/formStyles.js";
import { toFormErrors } from "../utils/api.js";
import {saveWithToast} from "../utils/saveWithToast.js";

// Fields that show their own error; other server errors appear above the buttons.
const inlineFields = ["name", "categoryId", "brand", "model", "hourlyRate"];

function CategoryDropdown({value, onChange, categories = [], invalid = false}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedCategory = categories.find(
        (cat) => Number(cat.id) === Number(value)
    );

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
                aria-invalid={invalid || undefined}
                className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3.5 text-sm transition-all duration-200 ease-out ${dropdownBorderClass(
                    isOpen,
                    invalid
                )}`}
            >
                <span className={selectedCategory ? "font-medium text-slate-900" : "text-slate-400"}>
                    {selectedCategory ? selectedCategory.name : "Select a category"}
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
                {categories.map((category) => {
                    const isSelected = Number(category.id) === Number(value);

                    return (
                        <button
                            key={category.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                                onChange(category.id);
                                setIsOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                                isSelected
                                    ? "bg-slate-100 font-medium text-slate-900"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                        >
                            <div>
                                <div className="leading-snug">{category.name}</div>
                                {category.description && (
                                    <div className="text-xs font-normal text-slate-400">
                                        {category.description}
                                    </div>
                                )}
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

const emptyForm = {
    name: "",
    categoryId: "",
    brand: "",
    model: "",
    hourlyRate: "",
};

export default function AddBikeDrawer({
                                          isOpen,
                                          onClose,
                                          onAddBike,
                                          categories = [],
                                      }) {
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    const updateField = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
    };

    // Reset the form each time the drawer opens.
    const [openedFor, setOpenedFor] = useState(null);
    const openKey = isOpen;
    if (openKey !== openedFor) {
        setOpenedFor(openKey);
        if (isOpen) {
            setFormData({
                ...emptyForm,
                categoryId: categories[0]?.id ?? "",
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

        const hourly = Number(formData.hourlyRate);
        const nextErrors = {};
        if (!formData.name.trim()) nextErrors.name = "Enter a bike name.";
        if (!formData.categoryId) nextErrors.categoryId = "Select a category.";
        if (!formData.brand.trim()) nextErrors.brand = "Enter a brand.";
        if (!formData.model.trim()) nextErrors.model = "Enter a model.";
        if (!formData.hourlyRate || Number.isNaN(hourly) || hourly <= 0) {
            nextErrors.hourlyRate = "Enter an hourly rate greater than 0.";
        }
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsSaving(true);
        try {
            const saving = onAddBike?.({
                categoryId: Number(formData.categoryId),
                name: formData.name.trim(),
                brand: formData.brand.trim(),
                model: formData.model.trim(),
                hourlyRate: hourly,
                status: "AVAILABLE",
            });
            await saveWithToast(saving, {
                loading: "Adding bike…",
                success: (bike) => `${bike?.name ?? "Bike"} added as ${bike?.code ?? "a new bike"}.`,
                error: "Couldn't add the bike.",
            });
            onClose?.();
        } catch (err) {
            setErrors(toFormErrors(err, inlineFields));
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
                aria-labelledby="add-bike-drawer-title"
                className={`fixed inset-y-2 right-2 flex w-[calc(100%-1.5rem)] max-w-sm flex-col rounded-2xl border border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isOpen ? "translate-x-0" : "translate-x-[calc(100%+1.5rem)]"
                }`}
            >
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                    <div className="space-y-1">
                        <h2
                            id="add-bike-drawer-title"
                            className="text-base font-semibold tracking-tight text-slate-950"
                        >
                            Add Bike
                        </h2>
                        <p className="text-xs text-slate-500">
                            Enter bike details below to add it to the available fleet.
                        </p>
                    </div>
                </div>

                {/* Form Body */}
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
                >
                    <div className="space-y-4">

                        {/* Bike Name */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="bike-name"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Bike
                            </label>
                            <input
                                id="bike-name"
                                type="text"
                                value={formData.name}
                                onChange={(e) =>
                                    updateField("name", e.target.value)
                                }
                                placeholder="e.g. Trailblazer Pro"
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={errors.name ? "bike-name-error" : undefined}
                                className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.name))}`}
                            />
                            <FieldError id="bike-name-error" message={errors.name} />
                        </div>

                        {/* Category Dropdown */}
                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium leading-none text-slate-900">
                                Category
                            </label>
                            <CategoryDropdown
                                value={formData.categoryId}
                                onChange={(categoryId) =>
                                    updateField("categoryId", categoryId)
                                }
                                categories={categories}
                                invalid={Boolean(errors.categoryId)}
                            />
                            <FieldError id="bike-category-error" message={errors.categoryId} />
                        </div>

                        {/* Brand / Model */}
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="bike-brand"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Brand
                                </label>
                                <input
                                    id="bike-brand"
                                    type="text"
                                    value={formData.brand}
                                    onChange={(e) =>
                                        updateField("brand", e.target.value)
                                    }
                                    placeholder="e.g. Trek"
                                    aria-invalid={Boolean(errors.brand)}
                                    aria-describedby={errors.brand ? "bike-brand-error" : undefined}
                                    className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.brand))}`}
                                />
                                <FieldError id="bike-brand-error" message={errors.brand} />
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="bike-model"
                                    className="block text-sm font-medium leading-none text-slate-900"
                                >
                                    Model
                                </label>
                                <input
                                    id="bike-model"
                                    type="text"
                                    value={formData.model}
                                    onChange={(e) =>
                                        updateField("model", e.target.value)
                                    }
                                    placeholder="e.g. Marlin 7"
                                    aria-invalid={Boolean(errors.model)}
                                    aria-describedby={errors.model ? "bike-model-error" : undefined}
                                    className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.model))}`}
                                />
                                <FieldError id="bike-model-error" message={errors.model} />
                            </div>
                        </div>

                        {/* Hourly Rate */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="bike-hourly-rate"
                                className="block text-sm font-medium leading-none text-slate-900"
                            >
                                Hourly Rate (₱)
                            </label>
                            <input
                                id="bike-hourly-rate"
                                type="number"
                                min="1"
                                step="0.01"
                                value={formData.hourlyRate}
                                onChange={(e) =>
                                    updateField("hourlyRate", e.target.value)
                                }
                                placeholder="e.g. 120.00"
                                aria-invalid={Boolean(errors.hourlyRate)}
                                aria-describedby={errors.hourlyRate ? "bike-hourly-rate-error" : undefined}
                                className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.hourlyRate))}`}
                            />
                            <FieldError id="bike-hourly-rate-error" message={errors.hourlyRate} />
                        </div>
                    </div>

                    <FieldError id="add-bike-form-error" message={errors.form} />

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
                            {isSaving ? "Saving…" : "Add bike"}
                        </button>
                    </div>
                </form>
            </aside>
        </div>
    );
}