// The API sends and expects Manila local times as ISO text without a zone: "2026-12-08T08:30:00".
// The drawers edit them as a date part ("Dec 08, 2026") and a time part ("8:30:00 AM").

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

function parseIso(iso) {
    const match = String(iso ?? "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (!match) return null;
    const [, year, month, day, hour, minute, second = "00"] = match;
    return {year, month: Number(month), day, hour: Number(hour), minute, second};
}

const to12Hour = (hour) => ({h: hour % 12 === 0 ? 12 : hour % 12, period: hour < 12 ? "AM" : "PM"});

/** "2026-12-08T08:30:00" -> "Dec 08, 2026 08:30 AM" (tables). Empty for null. */
export function formatDateTime(iso) {
    const p = parseIso(iso);
    if (!p) return "";
    const {h, period} = to12Hour(p.hour);
    return `${MONTHS[p.month - 1]} ${p.day}, ${p.year} ${pad(h)}:${p.minute} ${period}`;
}

/** "2026-12-08T08:30:00" -> {date: "Dec 08, 2026", time: "8:30:00 AM"} (drawer inputs). */
export function isoToParts(iso) {
    const p = parseIso(iso);
    if (!p) return {date: "", time: ""};
    const {h, period} = to12Hour(p.hour);
    return {
        date: `${MONTHS[p.month - 1]} ${p.day}, ${p.year}`,
        time: `${h}:${p.minute}:${p.second} ${period}`,
    };
}

/** {date: "Dec 08, 2026", time: "8:30 AM"} -> "2026-12-08T08:30:00", or null when either part can't be read. */
export function partsToIso(date, time) {
    const d = String(date ?? "").trim().match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})$/);
    const t = String(time ?? "").trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])$/);
    if (!d || !t) return null;

    const monthIndex = MONTHS.findIndex((m) => m.toLowerCase() === d[1].toLowerCase());
    let hour = Number(t[1]);
    const minute = Number(t[2]);
    const second = Number(t[3] ?? 0);
    if (monthIndex < 0 || hour < 1 || hour > 12 || minute > 59 || second > 59) return null;

    const isPm = t[4].toUpperCase() === "PM";
    if (hour === 12) hour = isPm ? 12 : 0;
    else if (isPm) hour += 12;

    return `${d[3]}-${pad(monthIndex + 1)}-${pad(d[2])}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
}
