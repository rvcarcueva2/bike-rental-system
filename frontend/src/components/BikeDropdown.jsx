import { useState, useRef, useEffect } from "react";
import { dropdownBorderClass } from "../utils/formStyles.js";

const formatBikeCode = (id) => `BK-${String(id).padStart(3, "0")}`;

export default function BikeDropdown({
    id,
    value,
    onChange,
    bikes = [],
    invalid = false,
    currentBikeId,
    ariaDescribedBy,
    menuClassName = "left-0 w-full",
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const selectedBike = bikes.find(
        (bike) => Number(bike.id) === Number(value)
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
                id={id}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-invalid={invalid || undefined}
                aria-describedby={ariaDescribedBy}
                onClick={() => setIsOpen((prev) => !prev)}
                className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3.5 text-sm transition-all duration-200 ease-out ${dropdownBorderClass(
                    isOpen,
                    invalid
                )}`}
            >
                <span
                    className={`truncate tabular-nums ${
                        selectedBike
                            ? "font-medium text-slate-900"
                            : "text-slate-400"
                    }`}
                >
                    {selectedBike
                        ? `${formatBikeCode(selectedBike.id)}`
                        : "Select a bike"}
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
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            <div
                role="listbox"
                className={`absolute z-50 mt-1.5 max-h-60 origin-top overflow-y-auto rounded-xl border border-slate-200/80 bg-white p-1 shadow-md transition-all duration-150 ease-out ${menuClassName} ${
                    isOpen
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                }`}
            >
                {bikes.length === 0 ? (
                    <div className="px-3 py-2.5 text-xs text-slate-400">
                        No available bikes in fleet.
                    </div>
                ) : (
                    bikes.map((bike) => {
                        const isSelected = Number(bike.id) === Number(value);
                        const isCurrent =
                            currentBikeId !== undefined &&
                            currentBikeId !== null &&
                            Number(bike.id) === Number(currentBikeId);

                        return (
                            <button
                                key={bike.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                    onChange(bike.id);
                                    setIsOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 ${
                                    isSelected
                                        ? "bg-slate-100 font-medium text-slate-900"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                }`}
                            >
                                <div className="min-w-0 pr-2">
                                    <div className="flex items-center gap-1.5 truncate leading-snug tabular-nums">
                                        <span className="truncate">
                                            {formatBikeCode(bike.id)} — {bike.name}
                                        </span>
                                        {isCurrent && (
                                            <span className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1 text-[10px] font-medium text-slate-500">
                                                Current
                                            </span>
                                        )}
                                    </div>
                                    <div className="truncate text-xs font-normal text-slate-400">
                                        {bike.brand} {bike.model} • ₱
                                        {Number(bike.hourlyRate || 0).toFixed(2)}/hr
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
                                        <path d="M20 6 9 17l-5-5" />
                                    </svg>
                                )}
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );
}
