export const TRACKING_TYPES = Object.freeze({
    NONE: "none",
    EXPIRY: "expiry",
    DOT: "dot",
});

export const TRACKING_LIST = Object.freeze(Object.values(TRACKING_TYPES));

const DOT = /^\d{4}$/;

export function parseDot(code) {
    if (!DOT.test(code)) return null;
    const week = Number(code.slice(0, 2));
    const year = 2000 + Number(code.slice(2));
    const january4 = new Date(Date.UTC(year, 0, 4));
    const monday = new Date(january4);
    monday.setUTCDate(january4.getUTCDate() - ((january4.getUTCDay() + 6) % 7) + (week - 1) * 7);
    const lastWeek = new Date(Date.UTC(year, 11, 28));
    const lastMonday = new Date(lastWeek);
    lastMonday.setUTCDate(lastWeek.getUTCDate() - ((lastWeek.getUTCDay() + 6) % 7));
    if (week < 1 || monday > lastMonday) return null;
    return monday.toISOString().slice(0, 10);
}

export function dotErrorKey(code, today) {
    if (!DOT.test(code)) return "batches.validation.dotFormat";
    const produced = parseDot(code);
    if (!produced) return "batches.validation.dotWeek";
    if (produced > today) return "batches.validation.dotFuture";
    return null;
}
