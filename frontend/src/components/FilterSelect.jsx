import {useState, useRef, useEffect} from "react";
import {ChevronDown, Check} from "lucide-react";

export default function FilterSelect({
                                         value,
                                         onChange,
                                         options = [],
                                         prefix,
                                         ariaLabel,
                                     }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const selectedOption = options.find((opt) => opt.value === value);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={ariaLabel}
                onClick={() => setIsOpen((prev) => !prev)}
                className={`group inline-flex min-w-[165px] items-center justify-between gap-2.5 rounded-xl border bg-white px-3.5 py-2 text-sm font-medium transition-all duration-200 ease-out ${
                    isOpen
                        ? "border-blue-500/80 ring-4 ring-blue-500/10 text-slate-900"
                        : "border-slate-200/80 text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50/70"
                }`}
            >
                <span className="truncate">
                    {prefix && (
                        <span className="mr-1 font-normal text-slate-400">
                            {prefix}:
                        </span>
                    )}
                    {selectedOption?.label}
                </span>

                <ChevronDown
                    size={15}
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ease-out group-hover:text-slate-600 ${
                        isOpen ? "rotate-180 text-blue-500" : ""
                    }`}
                />
            </button>

            {/* Dropdown Menu */}
            <div
                role="listbox"
                className={`absolute right-0 z-30 mt-2 w-52 origin-top-right rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all duration-200 ease-out ${
                    isOpen
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
                }`}
            >
                {options.map((option) => {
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
                                    ? "bg-blue-50/80 font-medium text-blue-600"
                                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                            }`}
                        >
                            <span className="flex items-center gap-2">
                                {option.dot && (
                                    <span
                                        className={`size-1.5 rounded-full ${option.dot}`}
                                    />
                                )}
                                {option.label}
                            </span>

                            {isSelected && (
                                <Check size={14} className="text-blue-500"/>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}