const sessions = [
    {
        plate: "ABC 1234",
        vehicle: "Car",
        slot: "A-02",
        entry: "08:30 AM",
        status: "Parked",
    },
    {
        plate: "XYZ 5678",
        vehicle: "Motorcycle",
        slot: "A-05",
        entry: "08:45 AM",
        status: "Parked",
    },
    {
        plate: "DEF 9012",
        vehicle: "SUV",
        slot: "B-02",
        entry: "09:10 AM",
        status: "Parked",
    },
    {
        plate: "GHI 3456",
        vehicle: "Car",
        slot: "B-04",
        entry: "09:25 AM",
        status: "Parked",
    },
];

export default function RecentSessions() {
    return (
        <div className="rounded-xl border border-slate-200/60 bg-white/80 text-slate-950 shadow-xs backdrop-blur-xl">
            {/* CardHeader */}
            <div className="flex flex-col space-y-1.5 border-b border-slate-200/60 p-6">
                <h2 className="text-base font-semibold leading-none tracking-tight">
                    Recent Parking Sessions
                </h2>
                <p className="text-sm text-slate-500">
                    Live overview of vehicles currently occupying parking slots.
                </p>
            </div>

            {/* CardContent + Table */}
            <div className="relative w-full overflow-x-auto">
                <table className="w-full caption-bottom text-sm">
                    <thead className="[&_tr]:border-b [&_tr]:border-slate-200/60">
                    <tr className="border-b border-slate-200/60 transition-colors hover:bg-slate-50/50">
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Plate Number
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Vehicle
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium  tracking-wider text-slate-500">
                            Slot
                        </th>
                        <th className="h-11 px-6 text-left align-middle font-medium tracking-wider text-slate-500">
                            Entry Time
                        </th>
                        <th className="h-11 px-6 text-right align-middle font-medium tracking-wider text-slate-500">
                            Status
                        </th>
                    </tr>
                    </thead>

                    <tbody className="[&_tr:last-child]:border-0">
                    {sessions.map((session) => (
                        <tr
                            key={session.plate}
                            className="border-b border-slate-200/60 transition-colors hover:bg-slate-100/50"
                        >
                            <td className="p-4 px-6 align-middle ">
                                {session.plate}
                            </td>
                            <td className="p-4 px-6 align-middle ">
                                {session.vehicle}
                            </td>
                            <td className="p-4 px-6 align-middle">
                                    <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-blue-400 px-2 py-0.5 text-xs text-white font-medium text-slate-700">
                                        {session.slot}
                                    </span>
                            </td>
                            <td className="p-4 px-6 align-middle tabular-nums">
                                {session.entry}
                            </td>
                            <td className="p-4 px-6 text-right align-middle">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/60 bg-white px-2.5 py-0.5 text-xs text-slate-600 ">
                                        <span className="size-1.5 rounded-full bg-lime-500" />
                                        {session.status}
                                    </span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}