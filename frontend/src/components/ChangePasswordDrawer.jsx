import {useEffect, useState} from "react";
import {createPortal} from "react-dom";
import FieldError from "./FieldError.jsx";
import PasswordInput from "./PasswordInput.jsx";
import {useAuth} from "../context/authContext.js";
import {toFormErrors} from "../utils/api.js";
import {saveWithToast} from "../utils/saveWithToast.js";

const MIN_LENGTH = 8;
const inlineFields = ["currentPassword", "newPassword", "confirmPassword"];
const emptyForm = {currentPassword: "", newPassword: "", confirmPassword: ""};

const fields = [
    {name: "currentPassword", label: "Current password", autoComplete: "current-password"},
    {name: "newPassword", label: "New password", autoComplete: "new-password", hint: `At least ${MIN_LENGTH} characters.`},
    {name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password"},
];

function validate(form) {
    const errors = {};
    if (!form.currentPassword) errors.currentPassword = "Enter your current password.";
    if (!form.newPassword) errors.newPassword = "Enter a new password.";
    else if (form.newPassword.length < MIN_LENGTH) errors.newPassword = `Use at least ${MIN_LENGTH} characters.`;
    if (form.newPassword && form.confirmPassword !== form.newPassword) {
        errors.confirmPassword = "The passwords don't match.";
    }
    return errors;
}

export default function ChangePasswordDrawer({isOpen, onClose}) {
    const {user, changePassword} = useAuth();
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [wasOpen, setWasOpen] = useState(false);

    // Start empty each time the drawer opens.
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) {
            setForm(emptyForm);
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

    const handleChange = (name, value) => {
        setForm((prev) => ({...prev, [name]: value}));
        setErrors((prev) => ({...prev, [name]: undefined, form: undefined}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSaving) return;

        const problems = validate(form);
        setErrors(problems);
        if (Object.keys(problems).length > 0) return;

        setIsSaving(true);
        try {
            await saveWithToast(changePassword(form.currentPassword, form.newPassword), {
                loading: "Changing password…",
                success: "Password changed.",
                error: "Couldn't change the password.",
            });
            onClose?.();
        } catch (err) {
            setErrors(toFormErrors(err, inlineFields));
        } finally {
            setIsSaving(false);
        }
    };

    // Rendered into <body>: the sidebar is its own stacking layer, which would keep the
    // drawer under the page content.
    return createPortal(
        <div
            aria-hidden={!isOpen}
            className={`font-geist fixed inset-0 z-50 transition-visibility duration-300 ${
                isOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
            }`}
        >
            <div
                onClick={() => onClose?.()}
                className={`fixed inset-0 bg-slate-950/35 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
                    isOpen ? "opacity-100" : "opacity-0"
                }`}
            />

            <aside
                role="dialog"
                aria-modal="true"
                aria-labelledby="change-password-title"
                className={`fixed inset-y-2 right-2 flex w-[calc(100%-1.5rem)] max-w-sm flex-col rounded-2xl border border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    isOpen ? "translate-x-0" : "translate-x-[calc(100%+1.5rem)]"
                }`}
            >
                <div className="border-b border-slate-100 px-6 py-5">
                    <h2 id="change-password-title" className="text-base font-semibold tracking-tight text-slate-950">
                        Change password
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        For <span className="font-medium text-slate-700">{user?.username}</span>. You stay signed in
                        on this browser.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
                >
                    <div className="space-y-4">
                        {fields.map(({name, label, autoComplete, hint}) => {
                            const errorId = `change-password-${name}-error`;
                            return (
                                <div key={name} className="space-y-1.5">
                                    <label
                                        htmlFor={`change-password-${name}`}
                                        className="block text-sm font-medium leading-none text-slate-900"
                                    >
                                        {label}
                                    </label>
                                    <PasswordInput
                                        id={`change-password-${name}`}
                                        autoComplete={autoComplete}
                                        value={form[name]}
                                        onChange={(e) => handleChange(name, e.target.value)}
                                        hasError={Boolean(errors[name])}
                                        aria-describedby={errors[name] ? errorId : undefined}
                                        // Fields stay mounted while closed; keep them out of the tab order.
                                        tabIndex={isOpen ? undefined : -1}
                                    />
                                    {errors[name] ? (
                                        <FieldError id={errorId} message={errors[name]}/>
                                    ) : (
                                        hint && <p className="text-xs text-slate-500">{hint}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div>
                        <FieldError id="change-password-form-error" message={errors.form}/>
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
                                className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg bg-blue-500 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-blue-500"
                            >
                                {isSaving ? "Saving…" : "Change password"}
                            </button>
                        </div>
                    </div>
                </form>
            </aside>
        </div>,
        document.body
    );
}
