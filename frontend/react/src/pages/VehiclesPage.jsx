"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import Header from "../components/Header";
import VehicleTable from "../components/VehicleTable";

const vehicles = [
    {
        id: "VEH-001",
        plate: "ABC 1234",
        owner: "Miguel Santos",
        vehicle: "Car",
        model: "Toyota Vios",
        color: "Silver",
        status: "Parked",
    },
    {
        id: "VEH-002",
        plate: "XYZ 5678",
        owner: "Sofia Reyes",
        vehicle: "Motorcycle",
        model: "Honda Click 160",
        color: "Matte Black",
        status: "Parked",
    },
    {
        id: "VEH-003",
        plate: "DEF 9012",
        owner: "Liam Mendoza",
        vehicle: "SUV",
        model: "Mitsubishi Montero",
        color: "White",
        status: "Inactive",
    },
    {
        id: "VEH-004",
        plate: "GHI 3456",
        owner: "Camille Cruz",
        vehicle: "Car",
        model: "Honda Civic",
        color: "Blue",
        status: "Parked",
    },
];

export default function VehiclesPage() {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredVehicles = vehicles.filter((item) => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        return (
            item.plate.toLowerCase().includes(q) ||
            item.owner.toLowerCase().includes(q) ||
            item.model.toLowerCase().includes(q) ||
            item.vehicle.toLowerCase().includes(q)
        );
    });

    return (
        <div className="min-h-screen bg-muted/40">
            <main className="pl-64">
                <Header title="Vehicles" />

                <div className="space-y-6 p-8">
                    {/* Top Action Bar */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full max-w-sm">
                            <Search
                                size={16}
                                className="pointer-events-none absolute left-3.5 top-1/2 "
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search plate, owner, or model..."
                                className="h-10 w-full rounded-xl border border-slate-200/80 bg-white/80 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs backdrop-blur-xl focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20"
                            />
                        </div>

                        <button
                            type="button"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-400 px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-500"
                        >
                            <Plus size={16} />
                            Add Vehicle
                        </button>
                    </div>

                    {/* Vehicle Table */}
                    <VehicleTable vehicles={filteredVehicles} />
                </div>
            </main>
        </div>
    );
}