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

export function addMonths(month: string, offset: number): string {
    const [year, monthNumber] = month.split("-").map(Number);
    return toMonthKey(new Date(year, monthNumber - 1 + offset, 1));
}

export function daysBetween(from: string, to: string): number {
    const ms = parseISODate(to).getTime() - parseISODate(from).getTime();
    return Math.round(ms / 86_400_000);
}

export function lastDayOfMonth(month: string): number {
    const [year, monthNumber] = month.split("-").map(Number);
    return new Date(year, monthNumber, 0).getDate();
}

function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatMonthName(monthIndex: number, length: "long" | "short" = "long"): string {
    const name = new Date(2000, monthIndex, 1).toLocaleString("pt-BR", { month: length });
    return capitalize(name.replace(".", ""));
}

export function formatDateLong(iso: string): string {
    return parseISODate(iso).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export function formatDateShort(iso: string): string {
    const [year, month, day] = iso.split("-");
    return `${day}/${month}/${year}`;
}

export function formatDayOfMonth(iso: string): string {
    return iso.slice(8, 10);
}
