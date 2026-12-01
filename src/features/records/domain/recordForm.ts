import type { RecordInput, TransactionRecord } from "../data/recordsRepository";
import type { RepeatType } from "./recurrence";
import { parseCurrencyInput } from "../../../shared/utils/currency";
import type { FormResult } from "../../../shared/types/form";

export type RecordType = TransactionRecord["type"];

export interface RecordFormValues {
    type: RecordType;
    name: string;
    amountText: string;
    categoryId: string;
    date: string;
    repeat: RepeatType | null;
    repeatUntil: string | null;
    description: string;
}

export type RecordFormResult = FormResult<RecordInput>;

export interface RecordPrefill {
    name?: string;
    amount?: number;
    date?: string;
    categoryId?: string;
}

export function applyRecordPrefill(values: RecordFormValues, prefill: RecordPrefill): RecordFormValues {
    return {
        ...values,
        type: "outgoing",
        name: prefill.name ?? values.name,
        amountText: prefill.amount ? String(prefill.amount) : values.amountText,
        date: prefill.date ?? values.date,
        categoryId: prefill.categoryId ?? values.categoryId,
    };
}

export function initialRecordFormValues(
    record: TransactionRecord | undefined,
    date: string
): RecordFormValues {
    return {
        type: record?.type ?? "outgoing",
        name: record?.name ?? "",
        amountText: record ? String(record.amount) : "",
        categoryId: record?.category_id ?? "",
        date,
        repeat: record?.repeat ?? null,
        repeatUntil: record?.repeat_until ?? null,
        description: record?.description ?? "",
    };
}

export function validateRecordForm(values: RecordFormValues): RecordFormResult {
    const name = values.name.trim();
    if (!name) {
        return { ok: false, error: { title: "Campo obrigatório", message: "Informe o nome do registro." } };
    }

    if (!values.categoryId) {
        return { ok: false, error: { title: "Campo obrigatório", message: "Selecione uma categoria." } };
    }

    const amount = parseCurrencyInput(values.amountText);
    if (amount <= 0) {
        return { ok: false, error: { title: "Valor inválido", message: "Informe um valor maior que zero." } };
    }

    if (values.repeat && values.repeatUntil && values.repeatUntil < values.date) {
        return {
            ok: false,
            error: {
                title: "Data inválida",
                message: "A data final da repetição deve ser igual ou posterior à data do registro.",
            },
        };
    }

    return {
        ok: true,
        input: {
            category_id: values.categoryId,
            name,
            description: values.description,
            amount,
            type: values.type,
            date: values.date,
            repeat: values.repeat,
            repeat_until: values.repeat ? values.repeatUntil : null,
        },
    };
}
