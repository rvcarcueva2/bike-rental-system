import {Info} from "lucide-react";

const formatCurrency = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const statusBadgeConfig = {
    PAID: {
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        label: "Paid",
    },
    PARTIAL: {
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        label: "Partial",
    },
    UNPAID: {
        badge: "border-rose-200 bg-rose-50 text-rose-700",
        label: "Unpaid",
    },
};

export default function PaymentTable({ payments = [], onEditPayment }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm">

            {/* CardContent + Table */}
            <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="h-11 px-6 font-medium">Transaction ID</th>
                        <th className="h-11 px-6 font-medium">Customer Name</th>
                        <th className="h-11 px-6 text-right font-medium">Base Amount</th>
                        <th className="h-11 px-6 text-right font-medium">Extension Fee</th>
                        <th className="h-11 px-6 text-right font-medium">Overdue Fee</th>
                        <th className="h-11 px-6 text-right font-medium">Total Amount</th>
                        <th className="h-11 px-6 font-medium">Payment Status</th>
                        <th className="h-11 px-6 text-center font-medium">Action</th>
                    </tr>
                    </thead>

                    <tbody>
                    {payments.length === 0 ? (
                        <tr>
                            <td
                                colSpan={8}
                                className="p-8 text-center text-sm text-slate-500"
                            >
                                No payment transactions found.
                            </td>
                        </tr>
                    ) : (
                        payments.map((payment) => {
                            const badge =
                                statusBadgeConfig[payment.paymentStatus] ||
                                statusBadgeConfig.PAID;

                            return (
                                <tr
                                    key={payment.id}
                                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                                >
                                    <td className="p-4 px-6 font-medium text-slate-700 tabular-nums">
                                        PAY-{String(payment.id).padStart(4, "0")}
                                    </td>
                                    <td className="p-4 px-6 font-medium text-slate-900">
                                        {payment.customerName}
                                    </td>
                                    <td className="p-4 px-6 text-right text-slate-700 tabular-nums">
                                        {formatCurrency(payment.baseAmount)}
                                    </td>
                                    <td className="p-4 px-6 text-right tabular-nums">
                                            <span
                                                className={
                                                    Number(payment.extensionFee || 0) > 0
                                                        ? "font-medium text-amber-600"
                                                        : "text-slate-500"
                                                }
                                            >
                                                {formatCurrency(payment.extensionFee)}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 text-right tabular-nums">
                                            <span
                                                className={
                                                    Number(payment.overdueFee || 0) > 0
                                                        ? "font-medium text-rose-600"
                                                        : "text-slate-500"
                                                }
                                            >
                                                {formatCurrency(payment.overdueFee)}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 text-right font-semibold text-slate-900 tabular-nums">
                                        {formatCurrency(payment.totalAmount)}
                                    </td>
                                    <td className="p-4 px-6">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.badge}`}
                                            >
                                                {badge.label}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 text-center">
                                        <button
                                            type="button"
                                            onClick={() => onEditPayment?.(payment)}
                                            aria-label={`Update payment PAY-${String(payment.id).padStart(4, "0")}`}
                                            title="Update payment"
                                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                                        >
                                            <Info size={16}/>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}