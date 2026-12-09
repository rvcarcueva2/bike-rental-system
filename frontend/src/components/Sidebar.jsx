"use client";

import {useCallback, useEffect, useRef, useState} from "react";
import {Link, useLocation} from "react-router-dom";
import {useAuth} from "../context/authContext.js";
import ChangePasswordDrawer from "./ChangePasswordDrawer.jsx";
import {
    LayoutDashboard,
    Bike,
    ClipboardList,
    CreditCard,
    Settings,
    KeyRound,
    LogOut,
} from "lucide-react";

const navigation = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/",
    },
    {
        label: "Bikes",
        icon: Bike,
        href: "/bikes",
    },
    {
        label: "Rentals",
        icon: ClipboardList,
        href: "/rentals",
    },
    {
        label: "Payments",
        icon: CreditCard,
        href: "/payments",
    },
    {
        label: "Settings",
        icon: Settings,
        href: "/settings",
    },
];

// "Parking Attendant" -> "PA"
const initialsOf = (name = "") =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("") || "?";

export default function Sidebar() {
    const {pathname} = useLocation();
    const {user, logout} = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);
    const profileRef = useRef(null);
    const closePassword = useCallback(() => setIsPasswordOpen(false), []);

    // Close the profile menu on a click outside it or on Escape.
    useEffect(() => {
        if (!isMenuOpen) return;
        const handleClick = (e) => {
            if (!profileRef.current?.contains(e.target)) setIsMenuOpen(false);
        };
        const handleKey = (e) => {
            if (e.key === "Escape") setIsMenuOpen(false);
        };
        document.addEventListener("mousedown", handleClick);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("keydown", handleKey);
        };
    }, [isMenuOpen]);

    const isActive = (href) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    return (
        <aside
            className="fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200/60 bg-white shadow-sm">
            {/* Logo */}
            <div className="flex h-20 items-center gap-3.5 px-7">
                <div
                    className="flex size-10 items-center justify-center rounded-xl bg-primary text-blue-500 shadow-sm shadow-primary/25">
                    <Bike size={22}/>
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900">
                    Bike Rental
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
                            <Link
                                key={item.label}
                                to={item.href}
                                aria-current={active ? "page" : undefined}
                                className={`group relative flex items-center gap-3.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                                    active
                                        ? "bg-blue-500 text-white"
                                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                                }`}
                            >
                                {/* Subtle active left indicator bar */}
                                {active && (
                                    <span className="absolute left-0 h-5 w-1 rounded-r-full bg-primary"/>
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
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* User Profile */}
            <div ref={profileRef} className="relative border-t border-slate-200/50 p-5">
                {isMenuOpen && (
                    <div
                        id="profile-menu"
                        role="menu"
                        className="absolute inset-x-5 bottom-full mb-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                    >
                        <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                                setIsMenuOpen(false);
                                setIsPasswordOpen(true);
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:outline-none"
                        >
                            <KeyRound size={16} className="text-slate-400"/>
                            Change password
                        </button>
                        <button
                            type="button"
                            role="menuitem"
                            onClick={logout}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:outline-none"
                        >
                            <LogOut size={16} className="text-slate-400"/>
                            Sign out
                        </button>
                    </div>
                )}
                <button
                    type="button"
                    onClick={() => setIsMenuOpen((open) => !open)}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    aria-controls={isMenuOpen ? "profile-menu" : undefined}
                    className="flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition-all duration-200 hover:bg-slate-100/80">
                    <div
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white ring-1 ring-slate-200">
                        {initialsOf(user?.fullName)}
                    </div>

                    <div className="flex-1 overflow-hidden">
                        <p className="truncate text-sm font-semibold text-slate-900">
                            {user?.fullName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            {user?.email || user?.username}
                        </p>
                    </div>

                </button>
            </div>

            <ChangePasswordDrawer isOpen={isPasswordOpen} onClose={closePassword}/>
        </aside>
    );
}