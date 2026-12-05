"use client";

import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    CarFront,
    ClipboardList,
    CreditCard,
    Settings,
    ParkingSquare,
    ChevronDown,
} from "lucide-react";

const navigation = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/",
    },
    {
        label: "Vehicles",
        icon: CarFront,
        href: "/vehicles",
    },
    {
        label: "Parking Sessions",
        icon: ClipboardList,
        href: "/sessions",
    },
    {
        label: "Payments",
        icon: CreditCard,
        href: "/payments",
    },
];

export default function Sidebar() {
    const [pathname, setPathname] = useState("");

    useEffect(() => {
        setPathname(window.location.pathname);
    }, []);

    const isActive = (href) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const settingsActive = isActive("/settings");

    return (
        <aside className="fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200/60 bg-white ">
            {/* Logo */}
            <div className="flex h-20 items-center gap-3.5 px-7">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-blue-400 shadow-sm shadow-primary/25">
                    <ParkingSquare size={22} />
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900">
                    ParkEase
                </span>
            </div>

            {/* Navigation */}
            <div className="flex-1 px-5 py-8">
                <p className="mb-4 px-3.5 text-[11px] tracking-wider text-slate-400">
                    MENU
                </p>

                <nav className="space-y-2">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <a
                                key={item.label}
                                href={item.href}
                                className={`group relative flex items-center gap-3.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                                    active
                                        ? "bg-blue-400 text-white"
                                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                                }`}
                            >
                                {/* Subtle active left indicator bar */}
                                {active && (
                                    <span className="absolute left-0 h-5 w-1 rounded-r-full bg-primary" />
                                )}
                                <Icon
                                    size={19}
                                    strokeWidth={active ? 2.2 : 1.8}
                                    className={`transition-transform duration-200 ${
                                        active
                                            ? "text-white"
                                            : "text-slate-400 group-hover:scale-105 group-hover:text-slate-700"
                                    }`}
                                />
                                {item.label}
                            </a>
                        );
                    })}
                </nav>

                <p className="mb-4 mt-10 px-3.5 text-[11px] tracking-wider text-slate-400">
                    PREFERENCES
                </p>

                <a
                    href="/settings"
                    className={`group relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                        settingsActive
                            ? "bg-blue-400 text-white"
                            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                >
                    {settingsActive && (
                        <span className="absolute left-0 h-5 w-1 rounded-r-full bg-primary" />
                    )}
                    <Settings
                        size={19}
                        strokeWidth={settingsActive ? 2.2 : 1.8}
                        className={`transition-transform duration-200 ${
                            settingsActive
                                ? "text-white"
                                : "text-slate-400 group-hover:scale-105 group-hover:text-slate-700"
                        }`}
                    />
                    Settings
                </a>
            </div>

            {/* User Profile */}
            <div className="border-t border-slate-200/50 p-5">
                <button className="flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-all duration-200 hover:bg-slate-100/80">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white ring-1 ring-slate-200">
                        PA
                    </div>

                    <div className="flex-1 overflow-hidden">
                        <p className="truncate text-sm font-semibold text-slate-900">
                            Parking Attendant
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            attendant@parkease.com
                        </p>
                    </div>

                    <ChevronDown size={16} className="text-slate-400" />
                </button>
            </div>
        </aside>
    );
}