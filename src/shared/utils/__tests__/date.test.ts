import {
    addDays,
    addMonths,
    daysBetween,
    formatDateShort,
    formatDayOfMonth,
    formatMonthName,
    lastDayOfMonth,
    toISODate,
    toMonthKey,
} from "../date";

describe("date utils", () => {
    it("formats local dates without converting to UTC", () => {
        const lateNight = new Date(2026, 10, 30, 23, 30);
        expect(toISODate(lateNight)).toBe("2026-11-30");
        expect(toMonthKey(lateNight)).toBe("2026-11");
    });

    it("adds days across month and year boundaries", () => {
        expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
        expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
        expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    });

    it("adds months without overflowing short months", () => {
        expect(addMonths("2026-01", 1)).toBe("2026-02");
        expect(addMonths("2026-01", -1)).toBe("2025-12");
        expect(addMonths("2026-11", 3)).toBe("2027-02");
    });

    it("counts days between dates", () => {
        expect(daysBetween("2026-05-31", "2026-05-30")).toBe(-1);
        expect(daysBetween("2024-02-28", "2024-03-01")).toBe(2);
    });

    it("returns the last day of each month", () => {
        expect(lastDayOfMonth("2026-02")).toBe(28);
        expect(lastDayOfMonth("2028-02")).toBe(29);
        expect(lastDayOfMonth("2026-04")).toBe(30);
    });

    it("formats dates for display", () => {
        expect(formatDateShort("2026-03-05")).toBe("05/03/2026");
        expect(formatDayOfMonth("2026-03-05")).toBe("05");
        expect(formatMonthName(1)).toMatch(/^Fevereiro$/i);
    });
});
