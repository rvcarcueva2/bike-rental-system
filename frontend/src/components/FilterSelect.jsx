import {useState, useRef, useEffect} from "react";
import {ChevronDown, Check} from "lucide-react";

export default function FilterSelect({
                                         value,
                                         onChange,
                                         options = [],
                                         prefix,
                                         ariaLabel,
                                         // multiple: value is an array of picked values; [] means "All".
                                         multiple = false,
                                         allValue = "ALL",
                                     }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const allOption = options.find((opt) => opt.value === allValue);
    const choiceOptions = options.filter((opt) => opt.value !== allValue);

    const isOptionSelected = (option) => {
        if (!multiple) return option.value === value;
        return option.value === allValue
            ? value.length === 0
            : value.includes(option.value);
    };

    const getButtonLabel = () => {
        if (!multiple) {
            return options.find((opt) => opt.value === value)?.label;
        }
        const picked = choiceOptions.filter((opt) => value.includes(opt.value));
        if (picked.length === 0) return allOption?.label ?? "All";
        if (picked.length <= 2) return picked.map((opt) => opt.label).join(", ");
        return `${picked.length} selected`;
    };

    const handleSelect = (option) => {
        if (!multiple) {
            onChange(option.value);
            setIsOpen(false);
            return;
        }
        // Multi-select stays open so several options can be picked in a row.
        if (option.value === allValue) {
            onChange([]);
            return;
        }
        const next = value.includes(option.value)
            ? value.filter((v) => v !== option.value)
            : [...value, option.value];
        // Picking every option is the same as "All".
        onChange(next.length === choiceOptions.length ? [] : next);
    };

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
                className={`group inline-flex min-w-[165px] max-w-xs items-center justify-between gap-2.5 rounded-xl border bg-white px-3.5 py-2 text-sm font-medium transition-all duration-200 ease-out ${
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
                    {getButtonLabel()}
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
                aria-multiselectable={multiple || undefined}
                className={`absolute right-0 z-30 mt-2 w-52 origin-top-right rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all duration-200 ease-out ${
                    isOpen
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
                }`}
            >
                {options.map((option) => {
                    const isSelected = isOptionSelected(option);

                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(option)}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                                isSelected
                                    ? "bg-blue-50/80 font-medium text-blue-600"
                                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                            }`}
                        >
                            <span className="flex items-center gap-2">
                                {multiple && (
                                    <span
                                        aria-hidden="true"
                                        className={`flex size-4 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                                            isSelected
                                                ? "border-blue-500 bg-blue-500 text-white"
                                                : "border-slate-300 bg-white"
                                        }`}
                                    >
                                        {isSelected && <Check size={11} strokeWidth={3}/>}
                                    </span>
                                )}
                                {option.dot && (
                                    <span
                                        className={`size-1.5 rounded-full ${option.dot}`}
                                    />
                                )}
                                {option.label}
                            </span>

                            {isSelected && !multiple && (
                                <Check size={14} className="text-blue-500"/>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}