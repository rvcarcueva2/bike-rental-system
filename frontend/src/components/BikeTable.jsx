import {SquarePen} from "lucide-react";

const statusConfig = {
    AVAILABLE: {dot: "bg-emerald-500", label: "Available"},
    RENTED: {dot: "bg-blue-500", label: "Rented"},
    MAINTENANCE: {dot: "bg-amber-500", label: "Maintenance"},
};

const formatCurrency = (amount) =>
    `₱${Number(amount).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function BikeTable({bikes = [], categories = [], onEditBike}) {
    const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));

    return (
        <div className="rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm">

            {/* CardContent + Table */}
            <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="h-11 px-6 font-medium">Bike ID</th>
                        <th className="h-11 px-6 font-medium">Bike</th>
                        <th className="h-11 px-6 font-medium">Category</th>
                        <th className="h-11 px-6 font-medium">Brand / Model</th>
                        <th className="h-11 px-6 text-right font-medium">Hourly Rate</th>
                        <th className="h-11 px-6 font-medium">Status</th>
                        <th className="h-11 px-6 text-right font-medium">Action</th>
                    </tr>
                    </thead>

                    <tbody>
                    {bikes.length === 0 ? (
                        <tr>
                            <td
                                colSpan={8}
                                className="p-8 text-center text-sm text-slate-500"
                            >
                                No bikes match the selected filter.
                            </td>
                        </tr>
                    ) : (
                        bikes.map((bike) => {
                            const currentStatus =
                                statusConfig[bike.status] || statusConfig.AVAILABLE;
                            const categoryName =
                                categoryMap.get(bike.categoryId) || "Uncategorized";

                            return (
                                <tr
                                    key={bike.id}
                                    className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                                >
                                    <td className="p-4 px-6 font-medium text-slate-700 tabular-nums">
                                        BK-{String(bike.id).padStart(3, "0")}
                                    </td>
                                    <td className="p-4 px-6 font-medium">
                                        {bike.name}
                                    </td>
                                    <td className="p-4 px-6">
                                            <span
                                                className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700">
                                                {categoryName}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 text-slate-600">
                                        {bike.brand} {bike.model}
                                    </td>
                                    <td className="p-4 px-6 text-right tabular-nums">
                                        {formatCurrency(bike.hourlyRate)}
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
                                        <div className="inline-flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => onEditBike?.(bike)}
                                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                            >
                                                <SquarePen size={16}/>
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