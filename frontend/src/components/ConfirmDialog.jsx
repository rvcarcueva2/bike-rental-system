import { useEffect, useRef } from "react";

export default function ConfirmDialog({
    isOpen,
    title,
    description,
    children,
    confirmLabel = "Confirm",
    // "danger" makes the confirm button red, for actions that can't be undone.
    tone = "default",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
}) {
    const confirmRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const timer = setTimeout(() => confirmRef.current?.focus(), 50);

        // Capture on window so Escape closes only this dialog, not the drawer behind it.
        const handleEscape = (e) => {
            if (e.key !== "Escape") return;
            e.stopPropagation();
            onCancel?.();
        };

        window.addEventListener("keydown", handleEscape, true);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("keydown", handleEscape, true);
        };
    }, [isOpen, onCancel]);

    return (
        <div
            aria-hidden={!isOpen}
            className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-visibility duration-200 ${
                isOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
            }`}
        >
            {/* Backdrop */}
            <div
                onClick={() => onCancel?.()}
                className={`fixed inset-0 bg-slate-950/35 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
                    isOpen ? "opacity-100" : "opacity-0"
                }`}
            />

            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby={description ? "confirm-dialog-description" : undefined}
                className={`relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all duration-200 ease-out ${
                    isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0"
                }`}
            >
                <h3
                    id="confirm-dialog-title"
                    className="text-base font-semibold tracking-tight text-slate-950"
                >
                    {title}
                </h3>
                {description && (
                    <p
                        id="confirm-dialog-description"
                        className="mt-1.5 text-sm text-slate-500"
                    >
                        {description}
                    </p>
                )}

                {children && <div className="mt-4">{children}</div>}

                <div className="mt-6 flex items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => onCancel?.()}
                        className="inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:ring-2 focus:ring-slate-950/10 focus:outline-none"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        ref={confirmRef}
                        type="button"
                        onClick={() => onConfirm?.()}
                        className={`inline-flex h-10 min-w-[120px] items-center justify-center rounded-lg px-5 text-sm font-medium text-white shadow-xs transition-colors focus:ring-2 focus:outline-none ${
                            tone === "danger"
                                ? "bg-red-600 hover:bg-red-700 focus:ring-red-600/30"
                                : "bg-blue-500 hover:bg-blue-600 focus:ring-blue-500/30"
                        }`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
