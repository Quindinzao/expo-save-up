import { db } from "../db";
import { createBaseRepository } from "./baseRepository";

const base = createBaseRepository("records", db);

const pad2 = (n: number) => String(n).padStart(2, "0");

const OCCURS_ON_DATE_SQL = `(
          r.date = ?1
          OR (r.repeat = 'daily' AND r.date <= ?1 AND (r.repeat_until IS NULL OR r.repeat_until >= ?1))
          OR (r.repeat IN ('monthly', 'yearly') AND r.date <= ?1 AND (r.repeat_until IS NULL OR r.repeat_until >= ?1)
              AND (r.repeat = 'monthly' OR strftime('%m', r.date) = strftime('%m', ?1))
              AND CAST(strftime('%d', ?1) AS INTEGER) = MIN(
                  CAST(strftime('%d', r.date) AS INTEGER),
                  CAST(strftime('%d', ?1, 'start of month', '+1 month', '-1 day') AS INTEGER)))
        )`;

/**
 * Retorna os dias (1..31) do mês `month` ("YYYY-MM") em que o registro ocorre.
 * Repetições mensais/anuais em dias inexistentes no mês caem no último dia do mês.
 */
export function getOccurrenceDaysInMonth(
    r: Pick<TransactionRecord, "date" | "repeat" | "repeat_until">,
    month: string
): number[] {
    const [year, targetMonth] = month.split("-").map(Number);
    const lastDay = new Date(year, targetMonth, 0).getDate();
    const [, rMonth, rDay] = r.date.split("-").map(Number);

    const isActiveOn = (day: number) => {
        const dateStr = `${month}-${pad2(day)}`;
        return r.date <= dateStr && (!r.repeat_until || r.repeat_until >= dateStr);
    };

    switch (r.repeat) {
        case "daily": {
            const days: number[] = [];
            for (let d = 1; d <= lastDay; d++) {
                if (isActiveOn(d)) days.push(d);
            }
            return days;
        }
        case "monthly": {
            const day = Math.min(rDay, lastDay);
            return isActiveOn(day) ? [day] : [];
        }
        case "yearly": {
            if (rMonth !== targetMonth) return [];
            const day = Math.min(rDay, lastDay);
            return isActiveOn(day) ? [day] : [];
        }
        default:
            return r.date.startsWith(`${month}-`) ? [rDay] : [];
    }
}

export interface TransactionRecord {
    id: string;
    user_id: string;
    category_id: string;
    date: string;
    name: string;
    description: string;
    amount: number;
    type: "incoming" | "outgoing";
    repeat?: "monthly" | "yearly" | "daily" | null;
    repeat_until?: string | null;
    created_at: string;
    edited_at: string;
}

export const recordsRepository = {
    ...base,

    insert: (record: TransactionRecord) => {
        db.runSync(
            `INSERT INTO records (
        id,
        user_id,
        category_id,
        date,
        name,
        description,
        amount,
        type,
        repeat,
        repeat_until,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                record.id,
                record.user_id,
                record.category_id,
                record.date,
                record.name,
                record.description,
                record.amount,
                record.type,
                record.repeat || null,
                record.repeat_until || null,
                new Date().toISOString(),
            ]
        );
    },

    update: (record: TransactionRecord) => {
        db.runSync(
            `UPDATE records SET
        category_id = ?,
        date = ?,
        name = ?,
        description = ?,
        amount = ?,
        type = ?,
        repeat = ?,
        repeat_until = ?,
        edited_at = ?
       WHERE id = ?`,
            [
                record.category_id,
                record.date,
                record.name,
                record.description,
                record.amount,
                record.type,
                record.repeat || null,
                record.repeat_until || null,
                new Date().toISOString(),
                record.id,
            ]
        );
    },

    getByDate: (date: string) => {
        return db.getAllSync(
            `SELECT r.*, c.name as category_name, c.icon as category_icon, c.color as category_color
       FROM records r
       LEFT JOIN categories c ON r.category_id = c.id
       WHERE ${OCCURS_ON_DATE_SQL}
       ORDER BY r.created_at DESC`,
            [date]
        );
    },

    getByUser: (userId: string) => {
        return db.getAllSync(
            `SELECT * FROM records
       WHERE user_id = ?
       ORDER BY date DESC`,
            [userId]
        );
    },

    getTotalByDate: (date: string, type?: "incoming" | "outgoing") => {
        let query = `SELECT SUM(r.amount) as total FROM records r WHERE ${OCCURS_ON_DATE_SQL}`;
        const params: any[] = [date];

        if (type) {
            query += " AND r.type = ?2";
            params.push(type);
        }

        const result = db.getFirstSync<{ total: number }>(query, params);
        return result?.total ?? 0;
    },

    getTotalsByMonth: (month: string): { income: number; outcome: number } => {
        // month format: "2026-04"
        const records = db.getAllSync<TransactionRecord>(
            `SELECT * FROM records WHERE date <= ? || '-31'`,
            [month]
        );

        let income = 0;
        let outcome = 0;

        for (const r of records) {
            const occurrences = getOccurrenceDaysInMonth(r, month).length;

            if (r.type === "incoming") {
                income += r.amount * occurrences;
            } else {
                outcome += r.amount * occurrences;
            }
        }

        return { income, outcome };
    },

    getDaysByMonth: (month: string): { date: string; totalIncome: number; totalOutcome: number }[] => {
        const records = db.getAllSync<TransactionRecord>(
            `SELECT * FROM records WHERE date <= ? || '-31'`,
            [month]
        );

        const dayTotals: { [key: string]: { income: number; outcome: number } } = {};

        for (const r of records) {
            for (const day of getOccurrenceDaysInMonth(r, month)) {
                const dateStr = `${month}-${pad2(day)}`;
                if (!dayTotals[dateStr]) dayTotals[dateStr] = { income: 0, outcome: 0 };
                if (r.type === "incoming") {
                    dayTotals[dateStr].income += r.amount;
                } else {
                    dayTotals[dateStr].outcome += r.amount;
                }
            }
        }

        return Object.entries(dayTotals)
            .map(([date, totals]) => ({ date, totalIncome: totals.income, totalOutcome: totals.outcome }))
            .sort((a, b) => b.date.localeCompare(a.date));
    },

    getYearlyTotalsGroupedByMonth: (year: string): { month: string; income: number; outcome: number }[] => {
        const results: { month: string; income: number; outcome: number }[] = [];
        for (let m = 1; m <= 12; m++) {
            const monthStr = `${year}-${String(m).padStart(2, "0")}`;
            const totals = recordsRepository.getTotalsByMonth(monthStr);
            results.push({
                month: monthStr,
                income: totals.income,
                outcome: totals.outcome,
            });
        }
        return results;
    },

    getFirstRecordDate: (): string | null => {
        const result = db.getFirstSync<{ date: string }>(
            `SELECT MIN(date) as date FROM records`
        );
        return result?.date ?? null;
    },

    getRecordsByMonthWithCategories: (month: string) => {
        const records = db.getAllSync<any>(
            `SELECT r.*, c.name as category_name, c.icon as category_icon, c.color as category_color
             FROM records r
             LEFT JOIN categories c ON r.category_id = c.id
             WHERE r.date <= ? || '-31'`,
            [month]
        );

        const monthRecords: any[] = [];

        for (const r of records) {
            const occurrences = getOccurrenceDaysInMonth(r, month).length;

            if (occurrences > 0) {
                monthRecords.push({
                    ...r,
                    total_amount: r.amount * occurrences,
                    occurrences
                });
            }
        }

        return monthRecords;
    }
};
