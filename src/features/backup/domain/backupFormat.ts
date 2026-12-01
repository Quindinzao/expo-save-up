import type {
    RecordException,
    RecordWithCategory,
} from "../../records/data/recordsRepository";
import type { Category } from "../../categories/data/categoriesRepository";
import type { User } from "../../profile/data/usersRepository";
import type { RepeatType } from "../../records/domain/recurrence";
import { formatCentsAsDecimal } from "../../../shared/utils/currency";
import { formatDateShort } from "../../../shared/utils/date";

export const BACKUP_FORMAT_VERSION = 1;

export interface BackupData {
    user: User | null;
    categories: Category[];
    records: RecordWithCategory[];
    exceptions: RecordException[];
}

const REPEAT_LABELS: Record<RepeatType, string> = {
    daily: "Diariamente",
    monthly: "Mensalmente",
    yearly: "Anualmente",
};

const CSV_HEADER = ["Data", "Nome", "Descrição", "Categoria", "Tipo", "Valor (R$)", "Repetição", "Repetir até"];

function escapeCsvValue(value: string): string {
    return /[";\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildRecordsCsv(records: RecordWithCategory[]): string {
    const rows = records.map((record) => [
        formatDateShort(record.date),
        record.name,
        record.description ?? "",
        record.category_name ?? "",
        record.type === "incoming" ? "Entrada" : "Saída",
        formatCentsAsDecimal(record.amount),
        record.repeat ? REPEAT_LABELS[record.repeat] : "",
        record.repeat_until ? formatDateShort(record.repeat_until) : "",
    ]);

    return "﻿" + [CSV_HEADER, ...rows]
        .map((row) => row.map(escapeCsvValue).join(";"))
        .join("\r\n");
}

export function buildBackupJson(data: BackupData, exportedAt: Date = new Date()): string {
    const records = data.records.map(
        ({ category_name, category_icon, category_color, ...record }) => record
    );

    return JSON.stringify(
        {
            app: "saveup",
            version: BACKUP_FORMAT_VERSION,
            exported_at: exportedAt.toISOString(),
            amounts_in_cents: true,
            user: data.user,
            categories: data.categories,
            records,
            record_exceptions: data.exceptions,
        },
        null,
        2
    );
}
