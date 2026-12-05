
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
        <section className="rounded-xl border border-slate-200/60 bg-white shadow-sm">
            <div className="border-b border-slate-200/60 p-5">
                <h2 className="text-base font-semibold tracking-tight">
                    Recent Parking Sessions
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Overview of currently parked vehicles
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-muted/40 text-xs text-muted-foreground">
                    <tr>
                        <th className="px-5 py-3 font-medium">Plate Number</th>
                        <th className="px-5 py-3 font-medium">Vehicle</th>
                        <th className="px-5 py-3 font-medium">Slot</th>
                        <th className="px-5 py-3 font-medium">Entry Time</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                    </tr>
                    </thead>

                    <tbody>
                    {sessions.map((session) => (
                        <tr key={session.plate} className="hover:bg-muted/30">
                            <td className="px-5 py-4 font-medium">
                                {session.plate}
                            </td>
                            <td className="px-5 py-4 text-muted-foreground">
                                {session.vehicle}
                            </td>
                            <td className="px-5 py-4">
                                {session.slot}
                            </td>
                            <td className="px-5 py-4 text-muted-foreground">
                                {session.entry}
                            </td>
                            <td className="px-5 py-4">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    {session.status}
                  </span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
