
import {
    ParkingSquare,
    CheckCircle2,
    CarFront,
    Clock,
} from "lucide-react";

import StatCard from "../components/StatCard";
import ParkingSpotGrid from "../components/ParkingSpotGrid.jsx";
import RecentSessions from "../components/RecentSessions";
import Header from "../components/Header.jsx";

export default function Dashboard() {
    return (
        <div className="min-h-screen bg-muted/40">

            <main className="min-h-screen pl-64">
                {/* Header */}
                <Header
                title={"Dashboard"}
                />

                {/* Dashboard Content */}
                <div className="space-y-6 p-8">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">
                            Welcome back!
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Here's what's happening in your parking facility today.
                        </p>
                    </div>

                    {/* Statistics */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total Cars Parked"
                            value="12"
                            description="Number of vehicles parked this week"
                            icon={ParkingSquare}
                        />

                        <StatCard
                            title="Available Spaces"
                            value="8"
                            description="Ready for incoming vehicles"
                            icon={CheckCircle2}
                        />

                        <StatCard
                            title="Occupied Spaces"
                            value="4"
                            description="Currently occupied"
                            icon={CarFront}
                        />

                        <StatCard
                            title="Active Sessions"
                            value="4"
                            description="Vehicles currently parked"
                            icon={Clock}
                        />
                    </div>

                    {/* Parking Spots */}
                    <ParkingSpotGrid />

                    {/* Recent Sessions */}
                    <RecentSessions />
                </div>
            </main>
        </div>
    );
}
