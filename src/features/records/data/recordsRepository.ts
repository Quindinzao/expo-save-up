import { db } from "../../../shared/database/db";
import { DEFAULT_USER_ID } from "../../profile/data/usersRepository";
import {
    getNthOccurrence,
    getOccurrenceDaysInMonth,
    getOccurrenceIndex,
    occursOn,
    RepeatType,
} from "../domain/recurrence";
import { addDays, daysBetween, lastDayOfMonth, pad2 } from "../../../shared/utils/date";
import { newId } from "../../../shared/utils/id";

export interface TransactionRecord {
    id: string;
    user_id: string;
    category_id: string;
    date: string;
    name: string;
    description: string;
    amount: number;
    type: "incoming" | "outgoing";
    repeat?: RepeatType | null;
    repeat_until?: string | null;
    created_at: string;
    edited_at?: string | null;
}

export interface RecordWithCategory extends TransactionRecord {
    category_name: string;
    category_icon: string;
    category_color: string;
}

export type RecordInput = Pick<
    TransactionRecord,
    "category_id" | "date" | "name" | "description" | "amount" | "type" | "repeat" | "repeat_until"
>;

export interface RecordWithOccurrences extends RecordWithCategory {
    total_amount: number;
    occurrences: number;
}

export type RecurrenceScope = "single" | "following" | "all";

export interface DayTotals {
    date: string;
    totalIncome: number;
    totalOutcome: number;
}

export interface MonthSummary {
    income: number;
    outcome: number;
    days: DayTotals[];
}

type ExceptionMap = Map<string, Set<string>>;

const SELECT_WITH_CATEGORY = `
    SELECT r.*, c.name AS category_name, c.icon AS category_icon, c.color AS category_color
    FROM records r
    LEFT JOIN categories c ON r.category_id = c.id`;

function loadRecordsBetween(start: string, end: string): RecordWithCategory[] {
    return db.getAllSync<RecordWithCategory>(
        `${SELECT_WITH_CATEGORY}
         WHERE r.date <= ?
           AND (r.date >= ? OR (r.repeat IS NOT NULL AND (r.repeat_until IS NULL OR r.repeat_until >= ?)))`,
        [end, start, start]
    );
}

function loadExceptionsBetween(start: string, end: string): ExceptionMap {
    const rows = db.getAllSync<{ record_id: string; date: string }>(
        `SELECT record_id, date FROM record_exceptions WHERE date BETWEEN ? AND ?`,
        [start, end]
    );

    const map: ExceptionMap = new Map();
    for (const row of rows) {
        const dates = map.get(row.record_id) ?? new Set<string>();
        dates.add(row.date);
        map.set(row.record_id, dates);
    }
    return map;
}

function monthRange(month: string) {
    return { start: `${month}-01`, end: `${month}-${pad2(lastDayOfMonth(month))}` };
}

function summarizeMonth(records: TransactionRecord[], exceptions: ExceptionMap, month: string): MonthSummary {
    const dayTotals = new Map<number, { income: number; outcome: number }>();
    let income = 0;
    let outcome = 0;

    for (const record of records) {
        for (const day of getOccurrenceDaysInMonth(record, month, exceptions.get(record.id))) {
            const totals = dayTotals.get(day) ?? { income: 0, outcome: 0 };
            if (record.type === "incoming") {
                totals.income += record.amount;
                income += record.amount;
            } else {
                totals.outcome += record.amount;
                outcome += record.amount;
            }
            dayTotals.set(day, totals);
        }
    }

    const days = [...dayTotals.entries()]
        .sort(([a], [b]) => b - a)
        .map(([day, totals]) => ({
            date: `${month}-${pad2(day)}`,
            totalIncome: totals.income,
            totalOutcome: totals.outcome,
        }));

    return { income, outcome, days };
}

function insertRecord(input: RecordInput): string {
    const id = newId();
    db.runSync(
        `INSERT INTO records (
            id, user_id, category_id, date, name, description, amount,
            type, repeat, repeat_until, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            id,
            DEFAULT_USER_ID,
            input.category_id,
            input.date,
            input.name,
            input.description,
            input.amount,
            input.type,
            input.repeat || null,
            input.repeat ? input.repeat_until || null : null,
            new Date().toISOString(),
        ]
    );
    return id;
}

function updateRecord(id: string, input: RecordInput) {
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
            input.category_id,
            input.date,
            input.name,
            input.description,
            input.amount,
            input.type,
            input.repeat || null,
            input.repeat ? input.repeat_until || null : null,
            new Date().toISOString(),
            id,
        ]
    );
}

function endRecurrenceBefore(record: TransactionRecord, date: string) {
    db.runSync(
        `UPDATE records SET repeat_until = ?, edited_at = ? WHERE id = ?`,
        [addDays(date, -1), new Date().toISOString(), record.id]
    );
    db.runSync(
        `DELETE FROM record_exceptions WHERE record_id = ? AND date >= ?`,
        [record.id, date]
    );
}

function addException(recordId: string, date: string) {
    db.runSync(
        `INSERT OR IGNORE INTO record_exceptions (record_id, date) VALUES (?, ?)`,
        [recordId, date]
    );
}

function remapExceptions(original: TransactionRecord, newStart: string, newRepeat: RepeatType | null) {
    const oldRepeat = original.repeat;
    if (!oldRepeat) return;

    if (oldRepeat !== newRepeat || !newRepeat) {
        db.runSync(`DELETE FROM record_exceptions WHERE record_id = ?`, [original.id]);
        return;
    }

    if (newStart === original.date) return;

    const rows = db.getAllSync<{ date: string }>(
        `SELECT date FROM record_exceptions WHERE record_id = ?`,
        [original.id]
    );
    db.runSync(`DELETE FROM record_exceptions WHERE record_id = ?`, [original.id]);

    for (const row of rows) {
        const index = getOccurrenceIndex(original.date, oldRepeat, row.date);
        addException(original.id, getNthOccurrence(newStart, newRepeat, index));
    }
}

function updateAllOccurrences(original: TransactionRecord, input: RecordInput, occurrenceDate: string) {
    const newStart = addDays(original.date, daysBetween(occurrenceDate, input.date));
    updateRecord(original.id, { ...input, date: newStart });
    remapExceptions(original, newStart, input.repeat ?? null);
}

export interface RecordException {
    record_id: string;
    date: string;
}

export const recordsRepository = {
    insert: insertRecord,

    getAllWithCategories: (): RecordWithCategory[] => {
        return db.getAllSync<RecordWithCategory>(`${SELECT_WITH_CATEGORY} ORDER BY r.date, r.created_at`);
    },

    getAllExceptions: (): RecordException[] => {
        return db.getAllSync<RecordException>(`SELECT record_id, date FROM record_exceptions ORDER BY date`);
    },

    getByDate: (date: string): RecordWithCategory[] => {
        const records = loadRecordsBetween(date, date);
        const exceptions = loadExceptionsBetween(date, date);

        return records
            .filter((record) => occursOn(record, date, exceptions.get(record.id)))
            .sort((a, b) => b.created_at.localeCompare(a.created_at));
    },

    getMonthSummary: (month: string): MonthSummary => {
        const { start, end } = monthRange(month);
        const records = loadRecordsBetween(start, end);
        const exceptions = loadExceptionsBetween(start, end);
        return summarizeMonth(records, exceptions, month);
    },

    getYearlyTotalsGroupedByMonth: (year: string): { month: string; income: number; outcome: number }[] => {
        const start = `${year}-01-01`;
        const end = `${year}-12-31`;
        const records = loadRecordsBetween(start, end);
        const exceptions = loadExceptionsBetween(start, end);

        return Array.from({ length: 12 }, (_, index) => {
            const month = `${year}-${pad2(index + 1)}`;
            const { income, outcome } = summarizeMonth(records, exceptions, month);
            return { month, income, outcome };
        });
    },

    getRecordsByMonthWithCategories: (month: string): RecordWithOccurrences[] => {
        const { start, end } = monthRange(month);
        const records = loadRecordsBetween(start, end);
        const exceptions = loadExceptionsBetween(start, end);

        return records.flatMap((record) => {
            const occurrences = getOccurrenceDaysInMonth(record, month, exceptions.get(record.id)).length;
            if (occurrences === 0) return [];
            return [{ ...record, total_amount: record.amount * occurrences, occurrences }];
        });
    },

    updateWithScope: (
        original: TransactionRecord,
        input: RecordInput,
        occurrenceDate: string,
        scope: RecurrenceScope
    ) => {
        db.withTransactionSync(() => {
            if (!original.repeat || scope === "all" || (scope === "following" && occurrenceDate <= original.date)) {
                updateAllOccurrences(original, input, occurrenceDate);
            } else if (scope === "single") {
                addException(original.id, occurrenceDate);
                insertRecord({ ...input, repeat: null, repeat_until: null });
            } else {
                endRecurrenceBefore(original, occurrenceDate);
                insertRecord(input);
            }
        });
    },

    deleteWithScope: (record: TransactionRecord, occurrenceDate: string, scope: RecurrenceScope) => {
        db.withTransactionSync(() => {
            if (!record.repeat || scope === "all" || (scope === "following" && occurrenceDate <= record.date)) {
                db.runSync(`DELETE FROM records WHERE id = ?`, [record.id]);
            } else if (scope === "single") {
                addException(record.id, occurrenceDate);
            } else {
                endRecurrenceBefore(record, occurrenceDate);
            }
        });
    },
};
