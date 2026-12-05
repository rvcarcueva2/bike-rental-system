export default function VehicleTable({ vehicles = [] }) {
    return (
        <div className="rounded-xl border border-slate-200/60 bg-white/80 text-slate-950 shadow-xs backdrop-blur-xl">

            {/* CardContent + Table */}
            <div className="relative w-full overflow-x-auto">
                <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b [&_tr]:border-slate-200/60">
                    <tr className="border-b border-slate-200/60 transition-colors hover:bg-slate-50/50">
                        <th className="h-11 px-6 text-left align-middle  text-slate-500">
                            Plate Number
                        </th>
                        <th className="h-11 px-6 text-left align-middle   text-slate-500">
                            Owner
                        </th>
                        <th className="h-11 px-6 text-left align-middle  text-slate-500">
                            Vehicle Type
                        </th>
                        <th className="h-11 px-6 text-left align-middle  text-slate-500">
                            Model
                        </th>
                        <th className="h-11 px-6 text-left align-middle  text-slate-500">
                            Color
                        </th>
                        <th className="h-11 px-6 text-right align-middle   text-slate-500">
                            Status
                        </th>
                    </tr>
                    </thead>

                    <tbody className="[&_tr:last-child]:border-0">
                    {vehicles.length === 0 ? (
                        <tr>
                            <td
                                colSpan={6}
                                className="p-8 text-center text-sm text-slate-500"
                            >
                                No vehicles found.
                            </td>
                        </tr>
                    ) : (
                        vehicles.map((item) => {
                            const isActive = item.status === "Parked";

                            return (
                                <tr
                                    key={item.id || item.plate}
                                    className="border-b border-slate-200/60 transition-colors hover:bg-slate-100/50"
                                >
                                    <td className="p-4 px-6 align-middle  text-slate-900">
                                        {item.plate}
                                    </td>
                                    <td className="p-4 px-6 align-middle font-medium text-slate-800">
                                        {item.owner}
                                    </td>
                                    <td className="p-4 px-6 align-middle">
                                            <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-slate-100/80 px-2 py-0.5 text-xs font-medium text-slate-700">
                                                {item.vehicle}
                                            </span>
                                    </td>
                                    <td className="p-4 px-6 align-middle text-slate-600">
                                        {item.model}
                                    </td>
                                    <td className="p-4 px-6 align-middle text-slate-600">
                                        {item.color}
                                    </td>
                                    <td className="p-4 px-6 text-right align-middle">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                    isActive
                                                        ? "border-emerald-200/80 bg-emerald-50/80 text-emerald-700"
                                                        : "border-slate-200/80 bg-slate-100/80 text-slate-600"
                                                }`}
                                            >
                                                <span
                                                    className={`size-1.5 rounded-full ${
                                                        isActive ? "bg-emerald-500" : "bg-slate-400"
                                                    }`}
                                                />
                                                {item.status}
                                            </span>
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