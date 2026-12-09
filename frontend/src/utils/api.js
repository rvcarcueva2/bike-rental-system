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

async function request(method, path, body) {
    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, {
            method,
            headers: body === undefined ? undefined : {"Content-Type": "application/json"},
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(
            "Can't reach the server. Make sure the Spring Boot app is running on port 8080.",
            0
        );
    }

    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);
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

export const categoriesApi = {
    list: () => request("GET", "/categories"),
};

export const bikesApi = {
    list: (params = {}) => request("GET", `/bikes${query(params)}`),
    create: (bike) => request("POST", "/bikes", bike),
    update: (id, bike) => request("PUT", `/bikes/${id}`, bike),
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
