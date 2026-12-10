import {AUTH_EXPIRED_EVENT, clearSavedAuth, getSavedAuth} from "./auth.js";

// Client for the Spring Boot API. In dev, Vite proxies /api to http://localhost:8080 (see vite.config.js).
const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
    constructor(message, status, fieldErrors = {}) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        // Server sends {"errors": {"fieldName": "message"}} for problems with one input.
        this.fieldErrors = fieldErrors;
    }
}

// Every request carries the signed-in user's HTTP Basic credentials. `options.authorization`
// sends other credentials instead (the login page checking what was typed).
const SERVER_UNREACHABLE =
    "Can't reach the server. Make sure the Spring Boot app is running on port 8080.";

async function request(method, path, body, options = {}) {
    const authorization = options.authorization ?? getSavedAuth();
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (authorization) headers.Authorization = authorization;

    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(SERVER_UNREACHABLE, 0);
    }

    // The saved credentials stopped working (e.g. the password was changed): back to the login page.
    if (response.status === 401 && !options.authorization) {
        clearSavedAuth();
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);
    // In dev the Vite proxy answers 502/504 (with no JSON) when the backend isn't running.
    if (data === null && [502, 503, 504].includes(response.status)) {
        throw new ApiError(SERVER_UNREACHABLE, response.status);
    }
    if (!response.ok) {
        throw new ApiError(
            data?.detail || `Request failed (${response.status}).`,
            response.status,
            data?.errors ?? {}
        );
    }
    return data;
}

const query = (params) => {
    const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "");
    return entries.length ? `?${new URLSearchParams(entries)}` : "";
};

export const authApi = {
    // The signed-in user. With `authorization`, checks those credentials: 401 means they're wrong.
    me: (authorization) => request("GET", "/auth/me", undefined, {authorization}),
    changePassword: (passwords) => request("PUT", "/auth/password", passwords),
};

export const categoriesApi = {
    list: () => request("GET", "/categories"),
};

export const bikesApi = {
    list: (params = {}) => request("GET", `/bikes${query(params)}`),
    create: (bike) => request("POST", "/bikes", bike),
    update: (id, bike) => request("PUT", `/bikes/${id}`, bike),
    remove: (id) => request("DELETE", `/bikes/${id}`),
};

export const rentalsApi = {
    list: (params = {}) => request("GET", `/rentals${query(params)}`),
    get: (id) => request("GET", `/rentals/${id}`),
    create: (rental) => request("POST", "/rentals", rental),
    update: (id, rental) => request("PUT", `/rentals/${id}`, rental),
};

export const settingsApi = {
    get: () => request("GET", "/settings"),
    update: (settings) => request("PUT", "/settings", settings),
};

export const paymentsApi = {
    list: (params = {}) => request("GET", `/payments${query(params)}`),
    create: (payment) => request("POST", "/payments", payment),
    settleOverdue: (id, overdueMethod) =>
        request("POST", `/payments/${id}/settle-overdue`, {overdueMethod}),
    settleExtension: (id, extensionMethod) =>
        request("POST", `/payments/${id}/settle-extension`, {extensionMethod}),
};

/**
 * Turns an API error into a drawer's `errors` object.
 * Server field names are renamed with `fieldMap`; errors for fields the drawer can't
 * show inline (not in `inlineFields`), and errors with no field, go to `errors.form`.
 */
export function toFormErrors(error, inlineFields, fieldMap = {}) {
    const result = {};
    const fieldErrors = error instanceof ApiError ? error.fieldErrors : {};

    for (const [serverField, message] of Object.entries(fieldErrors)) {
        const field = fieldMap[serverField] ?? serverField;
        const target = inlineFields.includes(field) ? field : "form";
        if (!result[target]) result[target] = message;
    }
    if (Object.keys(result).length === 0) {
        result.form = error?.message || "Something went wrong. Please try again.";
    }
    return result;
}
