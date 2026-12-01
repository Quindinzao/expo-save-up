import {
    getNthOccurrence,
    getOccurrenceDaysInMonth,
    getOccurrenceIndex,
    occursOn,
} from "../domain/recurrence";

describe("getOccurrenceDaysInMonth", () => {
    it("returns the day of a single record only in its own month", () => {
        const record = { date: "2026-02-10" };
        expect(getOccurrenceDaysInMonth(record, "2026-02")).toEqual([10]);
        expect(getOccurrenceDaysInMonth(record, "2026-03")).toEqual([]);
    });

    it("moves monthly occurrences to the last day of shorter months", () => {
        const rent = { date: "2026-01-31", repeat: "monthly" as const };
        expect(getOccurrenceDaysInMonth(rent, "2026-01")).toEqual([31]);
        expect(getOccurrenceDaysInMonth(rent, "2026-02")).toEqual([28]);
        expect(getOccurrenceDaysInMonth(rent, "2026-04")).toEqual([30]);
        expect(getOccurrenceDaysInMonth(rent, "2028-02")).toEqual([29]);
        expect(getOccurrenceDaysInMonth(rent, "2025-12")).toEqual([]);
    });

    it("handles yearly records on February 29", () => {
        const birthday = { date: "2024-02-29", repeat: "yearly" as const };
        expect(getOccurrenceDaysInMonth(birthday, "2025-02")).toEqual([28]);
        expect(getOccurrenceDaysInMonth(birthday, "2028-02")).toEqual([29]);
        expect(getOccurrenceDaysInMonth(birthday, "2025-03")).toEqual([]);
    });

    it("limits daily records to their active range", () => {
        const daily = { date: "2026-02-26", repeat: "daily" as const, repeat_until: "2026-03-02" };
        expect(getOccurrenceDaysInMonth(daily, "2026-02")).toEqual([26, 27, 28]);
        expect(getOccurrenceDaysInMonth(daily, "2026-03")).toEqual([1, 2]);
        expect(getOccurrenceDaysInMonth(daily, "2026-04")).toEqual([]);
    });

    it("respects repeat_until and excluded dates", () => {
        const monthly = { date: "2026-01-15", repeat: "monthly" as const, repeat_until: "2026-03-15" };
        expect(getOccurrenceDaysInMonth(monthly, "2026-03")).toEqual([15]);
        expect(getOccurrenceDaysInMonth(monthly, "2026-04")).toEqual([]);
        expect(getOccurrenceDaysInMonth(monthly, "2026-02", new Set(["2026-02-15"]))).toEqual([]);
    });
});

describe("occursOn", () => {
    it("matches clamped monthly occurrences", () => {
        const rent = { date: "2026-01-31", repeat: "monthly" as const };
        expect(occursOn(rent, "2026-02-28")).toBe(true);
        expect(occursOn(rent, "2026-03-30")).toBe(false);
        expect(occursOn(rent, "2026-03-31")).toBe(true);
    });
});

describe("occurrence index", () => {
    it("maps occurrences between series by position", () => {
        expect(getOccurrenceIndex("2026-01-31", "monthly", "2026-04-30")).toBe(3);
        expect(getNthOccurrence("2026-01-30", "monthly", 3)).toBe("2026-04-30");
        expect(getNthOccurrence("2026-01-31", "monthly", 1)).toBe("2026-02-28");
        expect(getOccurrenceIndex("2024-02-29", "yearly", "2026-02-28")).toBe(2);
        expect(getNthOccurrence("2026-02-26", "daily", 3)).toBe("2026-03-01");
    });
});
