// HTTP Basic credentials for the API, saved as the ready-made Authorization header.
// "Keep me signed in" saves them in localStorage (kept after the browser closes);
// otherwise sessionStorage (cleared when the tab closes).
const STORAGE_KEY = "bikeRental.auth";
// The signed-in user's name and email, kept wherever the credentials are.
const USER_KEY = "bikeRental.user";

// api.js fires this when the server stops accepting the saved credentials.
export const AUTH_EXPIRED_EVENT = "bikeRental:auth-expired";

export function basicAuthHeader(username, password) {
    // TextEncoder + btoa so names and passwords with non-Latin characters still encode correctly.
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    return `Basic ${btoa(String.fromCharCode(...bytes))}`;
}

export const getSavedAuth = () =>
    sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);

export function saveAuth(header, remember, user) {
    clearSavedAuth();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEY, header);
    storage.setItem(USER_KEY, JSON.stringify(user));
}

const savedAuthStorage = () => (localStorage.getItem(STORAGE_KEY) ? localStorage : sessionStorage);

export function getSavedUser() {
    try {
        return JSON.parse(savedAuthStorage().getItem(USER_KEY)) ?? null;
    } catch {
        return null;
    }
}

export function saveUser(user) {
    savedAuthStorage().setItem(USER_KEY, JSON.stringify(user));
}

// After a password change: same place as before (kept signed in or only for this tab).
export function replaceSavedAuth(header) {
    savedAuthStorage().setItem(STORAGE_KEY, header);
}

export function clearSavedAuth() {
    for (const storage of [sessionStorage, localStorage]) {
        storage.removeItem(STORAGE_KEY);
        storage.removeItem(USER_KEY);
    }
}
