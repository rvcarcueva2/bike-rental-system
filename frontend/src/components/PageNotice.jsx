// Page-level message above a table: loading, a failed load (with Retry), or a failed action.
export default function PageNotice({ isLoading, message, onRetry }) {
    if (isLoading) {
        return (
            <p role="status" className="text-sm text-slate-500">
                Loading…
            </p>
        );
    }
    if (!message) return null;

    return (
        <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
            <span>{message}</span>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-medium text-red-700 transition-colors hover:bg-red-100"
                >
                    Retry
                </button>
            )}
        </div>
    );
}
