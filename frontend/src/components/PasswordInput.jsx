import {useState} from "react";
import {Eye, EyeOff} from "lucide-react";
import {fieldBorderClass} from "../utils/formStyles.js";

// A password field with a Show/Hide button. Other props (id, value, onChange, autoComplete,
// aria-*) go to the <input>.
export default function PasswordInput({hasError = false, ...inputProps}) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div className="relative">
            <input
                {...inputProps}
                type={isVisible ? "text" : "password"}
                aria-invalid={hasError}
                className={`h-10 w-full rounded-lg border bg-white px-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:ring-2 focus:outline-none ${fieldBorderClass(hasError)}`}
            />
            <button
                type="button"
                onClick={() => setIsVisible((v) => !v)}
                aria-label={isVisible ? "Hide password" : "Show password"}
                aria-pressed={isVisible}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-slate-400 transition-colors hover:text-slate-700 focus:text-slate-700 focus:outline-none"
            >
                {isVisible ? <EyeOff size={16}/> : <Eye size={16}/>}
            </button>
        </div>
    );
}
