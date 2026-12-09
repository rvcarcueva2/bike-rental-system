import {useCallback, useEffect, useMemo, useState} from "react";
import {AuthContext} from "./authContext.js";
import {authApi} from "../utils/api.js";
import {
    AUTH_EXPIRED_EVENT,
    basicAuthHeader,
    clearSavedAuth,
    getSavedAuth,
    getSavedUser,
    replaceSavedAuth,
    saveAuth,
    saveUser,
} from "../utils/auth.js";

// Saved credentials and user from an earlier visit (or before a reload) show the app at once.
// Without a saved user (e.g. signed in before this was added), wait for the server's answer.
const initialUser = () => (getSavedAuth() ? getSavedUser() : null);
const initialStatus = () => (!getSavedAuth() ? "signedOut" : getSavedUser() ? "signedIn" : "checking");

export default function AuthProvider({children}) {
    const [user, setUser] = useState(initialUser);
    const [status, setStatus] = useState(initialStatus);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const saved = getSavedAuth();
        if (!saved) return;

        // Still checked with the server in the background: refreshes the name and email,
        // and signs out if the password no longer works.
        const shownAlready = Boolean(getSavedUser());
        let cancelled = false;
        authApi
            .me(saved)
            .then((me) => {
                if (cancelled) return;
                saveUser(me);
                setUser(me);
                setStatus("signedIn");
            })
            .catch((err) => {
                if (cancelled) return;
                if (err.status === 401) {
                    // Password changed or account removed: sign in again.
                    clearSavedAuth();
                    setUser(null);
                    setStatus("signedOut");
                } else if (shownAlready) {
                    // Server down but the app is already showing: its pages show their own error.
                } else {
                    // Server down: keep the credentials so Try again can still use them.
                    setError(err.message);
                    setStatus("unreachable");
                }
            });
        return () => {
            cancelled = true;
        };
    }, [attempt]);

    // Any API call answered with 401 signs the user out (api.js fires the event).
    useEffect(() => {
        const handleExpired = () => {
            setUser(null);
            setStatus("signedOut");
        };
        window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
        return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    }, []);

    // Throws the server's message ("Incorrect username or password.") when the check fails.
    const login = useCallback(async (username, password, remember) => {
        const header = basicAuthHeader(username, password);
        const me = await authApi.me(header);
        saveAuth(header, remember, me);
        setUser(me);
        setError("");
        setStatus("signedIn");
    }, []);

    const logout = useCallback(() => {
        clearSavedAuth();
        setUser(null);
        setStatus("signedOut");
    }, []);

    // Throws the server's field errors (e.g. wrong current password) as an ApiError.
    const changePassword = useCallback(
        async (currentPassword, newPassword) => {
            await authApi.changePassword({currentPassword, newPassword});
            // Later requests sign in with the new password.
            replaceSavedAuth(basicAuthHeader(user.username, newPassword));
        },
        [user]
    );

    const retry = useCallback(() => {
        setStatus("checking");
        setAttempt((n) => n + 1);
    }, []);

    const value = useMemo(
        () => ({user, status, error, login, logout, changePassword, retry}),
        [user, status, error, login, logout, changePassword, retry]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
