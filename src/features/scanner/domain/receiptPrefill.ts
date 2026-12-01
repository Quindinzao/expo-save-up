import type { ReceiptData } from "./receiptParser";
import type { RecordPrefill } from "../../records/domain/recordForm";

export function toRecordPrefill(receipt: ReceiptData, categoryId: string | null): RecordPrefill {
    return {
        ...(receipt.merchantName ? { name: receipt.merchantName } : {}),
        ...(receipt.totalCents ? { amount: receipt.totalCents } : {}),
        ...(receipt.date ? { date: receipt.date } : {}),
        ...(categoryId ? { categoryId } : {}),
    };
}

export function describeMissingFields(prefill: RecordPrefill): string[] {
    return [
        !prefill.name && "nome do estabelecimento",
        !prefill.amount && "valor total",
        !prefill.date && "data",
    ].filter((field): field is string => Boolean(field));
}
