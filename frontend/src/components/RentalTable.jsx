import {Info} from 'lucide-react';
import {formatDateTime} from "../utils/dates.js";

const statusConfig = {
    PENDING: {dot: "bg-amber-500", label: "Pending"},
    ACTIVE: {dot: "bg-blue-500", label: "Active"},
    OVERDUE: {dot: "bg-red-500", label: "Overdue"},
    RETURNED: {dot: "bg-purple-500", label: "Returned"},
    COMPLETED: {dot: "bg-emerald-500", label: "Completed"},
};

export default function RentalTable({rentals = [], onEditRental}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm">

            {/* CardContent + Table */}
            <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="h-11 px-6 font-medium">Rental ID</th>
                        <th className="h-11 px-6 font-medium">Customer Name</th>
                        <th className="h-11 px-6 font-medium">Bike</th>
                        <th className="h-11 px-6 font-medium">Rental Date</th>
                        <th className="h-11 px-6 font-medium">Expected Return</th>
                        <th className="h-11 px-6 font-medium">Actual Return</th>
                        <th className="h-11 px-6 font-medium">Status</th>
                        <th className="h-11 px-6 font-medium">Action</th>
                    </tr>
                    </thead>

                    <tbody>
                    {rentals.length === 0 ? (
                        <tr>
                            <td
                                colSpan={9}
                                className="p-8 text-center text-sm text-slate-500"
                            >
                                No rental transactions found.
                            </td>
                        </tr>
                    ) : (
                        rentals.map((rental) => {
                            const currentStatus = statusConfig[rental.status];

                            return (
                                <tr
                                    key={rental.id}
                                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                                >
                                    <td className="p-4 px-6 font-medium text-slate-700 tabular-nums">
                                        RNT-{String(rental.id).padStart(4, "0")}
                                    </td>
                                    <td className="p-4 px-6 text-slate-600 tabular-nums">
                                        {rental.customerName}
                                    </td>
                                    <td className="p-4 px-6">
                                            <span
                                                className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700">
                                                {rental.bikeCode ?? rental.bikeId}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 text-slate-600 tabular-nums">
                                        {formatDateTime(rental.rentalDate)}
                                    </td>
                                    <td className="p-4 px-6 text-slate-600 tabular-nums">
                                        {formatDateTime(rental.expectedReturnDate)}
                                    </td>
                                    <td className="p-4 px-6 text-slate-600 tabular-nums">
                                        {formatDateTime(rental.actualReturnDate)}
                                    </td>
                                    <td className="p-4 px-6">
                                            <span
                                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600">
                                                <span
                                                    className={`size-1.5 rounded-full ${currentStatus.dot}`}
                                                />
                                                {currentStatus.label}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 text-right">
                                        <div className="inline-flex items-center justify-left gap-2">

                                            <button
                                                type="button"
                                                onClick={() => onEditRental?.(rental)}
                                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                            >
                                                <Info size={16}/>
                                            </button>

                                        </div>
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