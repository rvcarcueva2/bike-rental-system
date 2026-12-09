import {useState} from "react";
import {Navigate, useLocation} from "react-router-dom";
import {Bike} from "lucide-react";
import FieldError from "../components/FieldError.jsx";
import PasswordInput from "../components/PasswordInput.jsx";
import {useAuth} from "../context/authContext.js";
import {fieldBorderClass} from "../utils/formStyles.js";

const inputClass = (hasError) =>
    `h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(hasError)}`;

export default function LoginPage() {
    const {status, login} = useAuth();
    const location = useLocation();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Signed in (now or already): go back to the page that sent the user here.
    if (status === "signedIn") {
        return <Navigate to={location.state?.from ?? "/"} replace/>;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const missing = {};
        if (!username.trim()) missing.username = "Enter your username.";
        if (!password) missing.password = "Enter your password.";
        setErrors(missing);
        if (Object.keys(missing).length > 0) return;

        setIsSubmitting(true);
        try {
            await login(username.trim(), password, remember);
        } catch (err) {
            setErrors({form: err.message});
            setIsSubmitting(false);
        }
    };

    return (
        <main className="font-geist flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="mb-8 flex flex-col items-center gap-3 text-center">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-white text-blue-500 shadow-sm ring-1 ring-slate-200">
                        <Bike size={26}/>
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">Bike Rental</h1>
                        <p className="text-sm text-slate-500">Sign in to manage bikes, rentals and payments.</p>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
                >
                    {errors.form && (
                        <p
                            role="alert"
                            id="login-form-error"
                            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
                        >
                            {errors.form}
                        </p>
                    )}

                    <div className="space-y-1.5">
                        <label htmlFor="login-username" className="block text-sm font-medium leading-none text-slate-900">
                            Username
                        </label>
                        <input
                            id="login-username"
                            type="text"
                            autoComplete="username"
                            autoFocus
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value);
                                setErrors((prev) => ({...prev, username: undefined}));
                            }}
                            aria-invalid={Boolean(errors.username)}
                            aria-describedby={errors.username ? "login-username-error" : undefined}
                            className={inputClass(Boolean(errors.username))}
                        />
                        <FieldError id="login-username-error" message={errors.username}/>
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="login-password" className="block text-sm font-medium leading-none text-slate-900">
                            Password
                        </label>
                        <PasswordInput
                            id="login-password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setErrors((prev) => ({...prev, password: undefined}));
                            }}
                            hasError={Boolean(errors.password)}
                            aria-describedby={errors.password ? "login-password-error" : undefined}
                        />
                        <FieldError id="login-password-error" message={errors.password}/>
                    </div>

                    <label className="flex items-center gap-2.5 text-sm text-slate-700">
                        <input
                            id="login-remember"
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className="size-4 rounded border-slate-300 accent-blue-500"
                        />
                        Keep me signed in
                    </label>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-blue-500 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-blue-500"
                    >
                        {isSubmitting ? "Signing in…" : "Sign in"}
                    </button>
                </form>
            </div>
        </main>
    );
}
