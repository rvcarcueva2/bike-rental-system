import { paymentsApi, rentalsApi } from "./api.js";

/**
 * Process Return: saves the rental as Returned (the server adds any overdue fee to its payment)
 * and returns the Payments page address that opens that payment so the rental can be completed.
 * Throws, without saving, if the rental has no payment yet.
 */
export async function processReturn(returnedRental) {
    const payment = (await paymentsApi.list()).find((p) => p.rentalId === returnedRental.id);
    if (!payment) {
        throw new Error(
            `RNT-${String(returnedRental.id).padStart(4, "0")} has no payment yet. Record it on the Payments page first.`
        );
    }
    await rentalsApi.update(returnedRental.id, returnedRental);
    return `/payments?rentalId=${returnedRental.id}`;
}
