import {useState, useEffect, useCallback} from "react";
import Header from "../components/Header.jsx";
import FieldError from "../components/FieldError.jsx";
import PageNotice from "../components/PageNotice.jsx";
import {settingsApi, toFormErrors} from "../utils/api.js";
import {fieldBorderClass} from "../utils/formStyles.js";

const inlineFields = ["overdueFeeAmount", "overdueFeeIntervalMinutes"];

const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

// 90 -> "1 h 30 min"
const formatMinutes = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return [h > 0 && `${h} h`, (m > 0 || h === 0) && `${m} min`].filter(Boolean).join(" ");
};

const toForm = (settings) => ({
    overdueFeeAmount: String(settings.overdueFeeAmount ?? ""),
    overdueFeeIntervalMinutes: String(settings.overdueFeeIntervalMinutes ?? ""),
});

export default function SettingsPage() {
    const [saved, setSaved] = useState(null);
    const [formData, setFormData] = useState({overdueFeeAmount: "", overdueFeeIntervalMinutes: ""});
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [savedMessage, setSavedMessage] = useState("");

    const loadData = useCallback(
        () =>
            settingsApi.get().then((settings) => {
                setSaved(settings);
                setFormData(toForm(settings));
                setLoadError("");
            }),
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

    const updateField = (field, value) => {
        setFormData((prev) => ({...prev, [field]: value}));
        setErrors((prev) => (prev[field] || prev.form ? {...prev, [field]: "", form: ""} : prev));
        setSavedMessage("");
    };

    const amount = Number(formData.overdueFeeAmount);
    const interval = Number(formData.overdueFeeIntervalMinutes);
    const isValidAmount = formData.overdueFeeAmount.trim() !== "" && Number.isFinite(amount) && amount >= 0;
    const isValidInterval = Number.isInteger(interval) && interval >= 1 && interval <= 1440;
    const isDirty =
        saved !== null &&
        (amount !== Number(saved.overdueFeeAmount) || interval !== Number(saved.overdueFeeIntervalMinutes));

    const handleSubmit = async (e) => {
        e.preventDefault();

        const nextErrors = {};
        if (!isValidAmount) nextErrors.overdueFeeAmount = "Enter an amount of ₱0.00 or more.";
        if (!isValidInterval) nextErrors.overdueFeeIntervalMinutes = "Enter whole minutes from 1 to 1440.";
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsSaving(true);
        try {
            const updated = await settingsApi.update({
                overdueFeeAmount: amount,
                overdueFeeIntervalMinutes: interval,
            });
            setSaved(updated);
            setFormData(toForm(updated));
            setSavedMessage("Settings saved. New fees apply to rentals returned from now on.");
        } catch (err) {
            setErrors(toFormErrors(err, inlineFields));
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        if (saved) setFormData(toForm(saved));
        setErrors({});
        setSavedMessage("");
    };

    return (
        <div className="min-h-screen bg-[#fcfcfc]">
            <main className="min-h-screen pl-64">
                <Header title="Settings"/>

                <div className="space-y-6 p-8 ">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Configure how the rental system charges and behaves.
                        </p>
                    </div>

                    <PageNotice isLoading={isLoading} message={loadError} onRetry={handleRetry}/>


                    {!isLoading && !loadError && (
                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className=" rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm"
                        >
                            <div className=" px-6 py-5">
                                <h3 className="text-base font-semibold tracking-tight">Overdue Fee</h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Charged when a bike comes back after its expected return. A return
                                    that's late by less than one interval is marked Overdue with no fee.
                                </p>
                            </div>

                            <div className="space-y-5 px-6 py-5">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="settings-overdue-amount"
                                            className="block text-sm font-medium leading-none text-slate-900"
                                        >
                                            Fee amount (₱)
                                        </label>
                                        <input
                                            id="settings-overdue-amount"
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            step="0.01"
                                            value={formData.overdueFeeAmount}
                                            onChange={(e) => updateField("overdueFeeAmount", e.target.value)}
                                            aria-invalid={Boolean(errors.overdueFeeAmount)}
                                            aria-describedby={
                                                errors.overdueFeeAmount ? "settings-overdue-amount-error" : undefined
                                            }
                                            className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 tabular-nums transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.overdueFeeAmount))}`}
                                        />
                                        <FieldError
                                            id="settings-overdue-amount-error"
                                            message={errors.overdueFeeAmount}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="settings-overdue-interval"
                                            className="block text-sm font-medium leading-none text-slate-900"
                                        >
                                            For every (minutes late)
                                        </label>
                                        <input
                                            id="settings-overdue-interval"
                                            type="number"
                                            inputMode="numeric"
                                            min="1"
                                            max="1440"
                                            step="1"
                                            value={formData.overdueFeeIntervalMinutes}
                                            onChange={(e) =>
                                                updateField("overdueFeeIntervalMinutes", e.target.value)
                                            }
                                            aria-invalid={Boolean(errors.overdueFeeIntervalMinutes)}
                                            aria-describedby={
                                                errors.overdueFeeIntervalMinutes
                                                    ? "settings-overdue-interval-error"
                                                    : undefined
                                            }
                                            className={`h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 tabular-nums transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(Boolean(errors.overdueFeeIntervalMinutes))}`}
                                        />
                                        <FieldError
                                            id="settings-overdue-interval-error"
                                            message={errors.overdueFeeIntervalMinutes}
                                        />
                                    </div>
                                </div>

                                {/* Live example of the rule with the values typed above */}
                                {isValidAmount && isValidInterval && (
                                    <div
                                        id="settings-overdue-preview"
                                        className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm"
                                    >
                                        <p className="font-medium text-slate-900">
                                            {formatCurrency(amount)} for every full {formatMinutes(interval)} late
                                        </p>
                                        <dl className="mt-3 space-y-1.5 tabular-nums">
                                            {[1, interval - 1, interval, interval * 2]
                                                .filter((m, i, all) => m >= 1 && all.indexOf(m) === i)
                                                .map((minutes) => (
                                                    <div key={minutes} className="flex justify-between">
                                                        <dt className="text-slate-500">
                                                            {formatMinutes(minutes)} late
                                                        </dt>
                                                        <dd className="font-medium text-slate-900">
                                                            {formatCurrency(Math.floor(minutes / interval) * amount)}
                                                        </dd>
                                                    </div>
                                                ))}
                                        </dl>
                                    </div>
                                )}

                                <FieldError id="settings-form-error" message={errors.form}/>
                                {savedMessage && (
                                    <p role="status" className="text-xs font-medium text-emerald-600">
                                        {savedMessage}
                                    </p>
                                )}
                            </div>

                            <div
                                className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    disabled={!isDirty || isSaving}
                                    className="inline-flex h-10 min-w-[100px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                                >
                                    Reset
                                </button>
                                <button
                                    type="submit"
                                    disabled={!isDirty || isSaving}
                                    className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg bg-blue-500 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                                >
                                    {isSaving ? "Saving…" : "Save changes"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </div>
    );
}
