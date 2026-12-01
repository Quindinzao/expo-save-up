import { addDays, daysBetween, lastDayOfMonth, pad2 } from "../../../shared/utils/date";

export type RepeatType = "daily" | "monthly" | "yearly";

export interface RecurrenceSource {
    date: string;
    repeat?: RepeatType | null;
    repeat_until?: string | null;
}

export function getOccurrenceDaysInMonth(
    record: RecurrenceSource,
    month: string,
    excludedDates?: ReadonlySet<string>
): number[] {
    const targetMonth = Number(month.split("-")[1]);
    const lastDay = lastDayOfMonth(month);
    const [, recordMonth, recordDay] = record.date.split("-").map(Number);

    const toDate = (day: number) => `${month}-${pad2(day)}`;
    const isActiveOn = (day: number) => {
        const date = toDate(day);
        return record.date <= date && (!record.repeat_until || record.repeat_until >= date);
    };

    let days: number[];

    switch (record.repeat) {
        case "daily":
            days = [];
            for (let day = 1; day <= lastDay; day++) {
                if (isActiveOn(day)) days.push(day);
            }
            break;
        case "monthly": {
            const day = Math.min(recordDay, lastDay);
            days = isActiveOn(day) ? [day] : [];
            break;
        }
        case "yearly": {
            const day = Math.min(recordDay, lastDay);
            days = recordMonth === targetMonth && isActiveOn(day) ? [day] : [];
            break;
        }
        default:
            days = record.date.startsWith(`${month}-`) ? [recordDay] : [];
    }

    if (!excludedDates || excludedDates.size === 0) return days;
    return days.filter((day) => !excludedDates.has(toDate(day)));
}

function toMonthIndex(iso: string): number {
    const [year, month] = iso.split("-").map(Number);
    return year * 12 + (month - 1);
}

function fromMonthIndex(index: number, day: number): string {
    const month = `${Math.floor(index / 12)}-${pad2((index % 12) + 1)}`;
    return `${month}-${pad2(Math.min(day, lastDayOfMonth(month)))}`;
}

export function getOccurrenceIndex(start: string, repeat: RepeatType, date: string): number {
    switch (repeat) {
        case "daily":
            return daysBetween(start, date);
        case "monthly":
            return toMonthIndex(date) - toMonthIndex(start);
        case "yearly":
            return Number(date.slice(0, 4)) - Number(start.slice(0, 4));
    }
}

export function getNthOccurrence(start: string, repeat: RepeatType, index: number): string {
    const day = Number(start.slice(8, 10));
    switch (repeat) {
        case "daily":
            return addDays(start, index);
        case "monthly":
            return fromMonthIndex(toMonthIndex(start) + index, day);
        case "yearly":
            return fromMonthIndex(toMonthIndex(start) + index * 12, day);
    }
}

export function occursOn(
    record: RecurrenceSource,
    date: string,
    excludedDates?: ReadonlySet<string>
): boolean {
    const day = Number(date.slice(8, 10));
    return getOccurrenceDaysInMonth(record, date.slice(0, 7), excludedDates).includes(day);
}
