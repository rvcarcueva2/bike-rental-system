const rentals = [
    {
        id: "RNT-1023",
        customer: "Maria Clara",
        bike: "Giant Talon 2 (BK-09)",
        rentalDate: "Dec 06, 09:00 AM",
        expectedReturn: "Dec 06, 06:00 PM",
        paymentStatus: "Paid",
        status: "OVERDUE",
    },
    {
        id: "RNT-1022",
        customer: "Jose Rizal",
        bike: "Specialized Allez (BK-02)",
        rentalDate: "Dec 07, 10:15 AM",
        expectedReturn: "Dec 08, 10:15 AM",
        paymentStatus: "Unpaid",
        status: "OVERDUE",
    },

];

const statusConfig = {
    ACTIVE: {dot: "bg-blue-500", label: "Active"},
    OVERDUE: {dot: "bg-red-500", label: "Overdue"},
    PENDING: {dot: "bg-orange-500", label: "Pending Payment"},
    COMPLETED: {dot: "bg-emerald-500", label: "Completed"},
};

export default function RecentRentals({onReturnBike}) {
    const overdueRentals = rentals.filter(
        (rental) => rental.status === "OVERDUE"
    );
    return (
        <div className="rounded-xl border border-slate-200/60 bg-white/80 text-slate-950 shadow-xs backdrop-blur-xl">
            {/* CardHeader */}
            <div className="flex flex-col space-y-1.5 border-b border-slate-200/60 p-6">
                <h2 className="text-base font-semibold leading-none tracking-tight">
                    Overdue Rental Transactions
                </h2>
            </div>

            {/* CardContent + Table */}
            <div className="relative w-full overflow-x-auto">
                <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b [&_tr]:border-slate-200/60">
                    <tr className="border-b border-slate-200/60 transition-colors hover:bg-slate-50/50">
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Rental ID
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Customer
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Bike
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Expected Return
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Payment
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Status
                        </th>
                        <th className="h-11 px-6 text-right align-middle font-medium tracking-wider text-slate-500">
                            Action
                        </th>
                    </tr>
                    </thead>

                    <tbody className="[&_tr:last-child]:border-0">
                    {overdueRentals.map((rental) => {
                        const currentStatus = statusConfig[rental.status] || statusConfig.ACTIVE;

                        return (
                            <tr
                                key={rental.id}
                                className="border-b border-slate-200/60 transition-colors hover:bg-slate-100/50"
                            >
                                <td className="p-4 px-6 align-middle font-medium text-slate-700">
                                    {rental.id}
                                </td>
                                <td className="p-4 px-6 align-middle">
                                    {rental.customer}
                                </td>
                                <td className="p-4 px-6 align-middle">
                                        <span
                                            className="inline-flex items-center rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-xs font-medium text-slate-700">
                                            {rental.bike}
                                        </span>
                                </td>
                                <td className="p-4 px-6 align-middle tabular-nums text-slate-600">
                                    {rental.expectedReturn}
                                </td>
                                <td className="p-4 px-6 align-middle">
                                        <span
                                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                                                rental.paymentStatus === "Paid"
                                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                            }`}
                                        >
                                            {rental.paymentStatus}
                                        </span>
                                </td>
                                <td className="p-4 px-6 align-middle">
                                        <span
                                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600">
                                            <span className={`size-1.5 rounded-full ${currentStatus.dot}`}/>
                                            {currentStatus.label}
                                        </span>
                                </td>
                                <td className="p-4 px-6 text-right align-middle">
                                    <button
                                        onClick={() => onReturnBike?.(rental)}
                                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                        Process Return
                                    </button>

                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}