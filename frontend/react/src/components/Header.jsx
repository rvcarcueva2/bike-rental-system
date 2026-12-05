"use client";
import { useEffect, useState } from "react";

export default function Header({ title }) {
    const [time, setTime] = useState("");

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            const formatted = new Intl.DateTimeFormat("en-US", {
                timeZone: "Asia/Manila",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
            }).format(now);
            setTime(formatted);
        };

        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/60 bg-white/80 px-8 backdrop-blur-xl">
            <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                    {title}
                </h1>
            </div>

            {/* Local Time (GMT+8) */}
            <div className="flex items-center rounded-xl border border-slate-200/60 bg-slate-100/70 px-4 py-2">
                <span className="tabular-nums text-slate-800 text-sm">
                    {time || "--:--:-- --"}
                </span>
            </div>
        </header>
    );
}