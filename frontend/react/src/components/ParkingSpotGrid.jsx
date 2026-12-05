
import { CarFront, Check } from "lucide-react";

const parkingSpots = [
    { id: "A-01", status: "available" },
    { id: "A-02", status: "occupied" },
    { id: "A-03", status: "available" },
    { id: "A-04", status: "available" },
    { id: "A-05", status: "occupied" },
    { id: "A-06", status: "available" },
    { id: "B-01", status: "available" },
    { id: "B-02", status: "occupied" },
    { id: "B-03", status: "available" },
    { id: "B-04", status: "occupied" },
    { id: "B-05", status: "available" },
    { id: "B-06", status: "available" },
];

export default function ParkingSpotGrid() {
    const available = parkingSpots.filter(
        (spot) => spot.status === "available"
    ).length;

    const occupied = parkingSpots.length - available;

    return (
        <section className="rounded-xl border border-slate-200/60 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/60 p-5">
                <div>
                    <h2 className="text-base font-bold tracking-tight">
                        Available Parking Spots
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Monitor parking space occupancy
                    </p>
                </div>

                <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-lime-500" />
            Available ({available})
          </span>

                    <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-gray-500" />
            Occupied ({occupied})
          </span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3 p-5 sm:grid-cols-4 lg:grid-cols-6">
                {parkingSpots.map((spot) => {
                    const isAvailable = spot.status === "available";

                    return (
                        <div
                            key={spot.id}
                            className={`flex flex-col items-center justify-center gap-2 rounded-lg  p-4 transition-colors ${
                                isAvailable
                                    ? "bg-lime-200"
                                    : "bg-gray-200 text-gray-700"
                            }`}
                        >
                            {isAvailable ? (
                                <Check size={20} strokeWidth={2} />
                            ) : (
                                <CarFront size={20} strokeWidth={1.8} />
                            )}

                            <span className="text-sm font-semibold">
                {spot.id}
              </span>

                            <span className="text-[11px] font-medium">
                {isAvailable ? "Available" : "Occupied"}
              </span>
                        </div>
                    );
                })}
            </div>

            <div className="border-t border-slate-200/60 px-5 py-3">
                <p className="text-xs text-muted-foreground">
                    Showing {parkingSpots.length} parking spaces
                </p>
            </div>
        </section>
    );
}
