import {Navigate, useLocation} from "react-router-dom";
import {useAuth} from "../context/authContext.js";

// Shows its children only to a signed-in user; anyone else goes to /login and comes back
// to the same page (including ?rentalId=...) after signing in.
export default function RequireAuth({children}) {
    const {status, error, retry} = useAuth();
    const location = useLocation();

    if (status === "signedOut") {
        return <Navigate to="/login" replace state={{from: location}}/>;
    }

    if (status === "checking" || status === "unreachable") {
        return (
            <div className="font-geist flex min-h-screen items-center justify-center bg-slate-50 px-4">
                {status === "checking" ? (
                    <p className="text-sm text-slate-500" role="status">Signing you in…</p>
                ) : (
                    <div className="max-w-sm space-y-4 text-center">
                        <p className="text-sm text-slate-700" role="alert">{error}</p>
                        <button
                            type="button"
                            onClick={retry}
                            className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-500 px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                        >
                            Try again
                        </button>
                    </div>
                )}
            </div>
        );
    }

    return children;
}
