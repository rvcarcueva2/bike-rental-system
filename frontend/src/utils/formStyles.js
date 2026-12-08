// Border / ring classes for text inputs, switching to red when the field has an error.
export const fieldBorderClass = (hasError) =>
    hasError
        ? "border-red-400 hover:border-red-400 focus:border-red-500 focus:ring-red-500/10"
        : "border-slate-200 hover:border-slate-300 focus:border-slate-900 focus:ring-slate-950/10";

// Border / ring classes for the custom dropdown trigger buttons.
export const dropdownBorderClass = (isOpen, hasError) =>
    hasError
        ? "border-red-400 ring-2 ring-red-500/10"
        : isOpen
            ? "border-slate-900 ring-2 ring-slate-950/10"
            : "border-slate-200 hover:border-slate-300";
