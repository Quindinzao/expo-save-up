export const pad2 = (n: number) => String(n).padStart(2, "0");

export function toISODate(date: Date): string {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function toMonthKey(date: Date): string {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

export function todayISO(): string {
    return toISODate(new Date());
}

export function parseISODate(iso: string): Date {
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function addDays(iso: string, days: number): string {
    const date = parseISODate(iso);
    date.setDate(date.getDate() + days);
    return toISODate(date);
}

export function daysBetween(from: string, to: string): number {
    const ms = parseISODate(to).getTime() - parseISODate(from).getTime();
    return Math.round(ms / 86_400_000);
}

export function lastDayOfMonth(month: string): number {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Date(year, monthNumber, 0).getDate();
}
