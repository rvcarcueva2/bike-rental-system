import {toast} from "sonner";

/**
 * Shows one toast for a save that moves from loading to success or error (Sonner's
 * toast.promise), and returns the same promise so the drawer can still await it and show
 * field errors inline.
 *
 * @param promise  the save, e.g. onAddBike(...)
 * @param loading  text while saving, e.g. "Adding bike…"
 * @param success  text, or (result) => text, once it's saved
 * @param error    start of the failure text, e.g. "Couldn't add the bike."; the server's reason follows
 */
export function saveWithToast(promise, {loading, success, error}) {
    const saving = Promise.resolve(promise);
    toast.promise(saving, {
        loading,
        success,
        error: (err) => `${error} ${err?.message ?? ""}`.trim(),
    });
    return saving;
}
