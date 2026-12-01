import { stripAccents } from "./text";

export interface OcrFrame {
    top: number;
    left: number;
    width: number;
    height: number;
}

export interface OcrLine {
    text: string;
    frame?: OcrFrame;
}

export interface ReceiptData {
    merchantName: string | null;
    totalCents: number | null;
    date: string | null;
}

interface Line {
    text: string;
    upper: string;
    frame?: OcrFrame;
}

const MONEY_PATTERN = /(\d{1,3}(?:\.\d{3})+|\d+)[.,](\d{2})(?![\d.,])/g;
const DATE_PATTERN = /\b(\d{2})[/.-](\d{2})[/.-](\d{4}|\d{2})\b/g;

const TOTAL_LABELS = [
    /VALOR\s*(TOTAL\s*)?A\s*PAGAR/,
    /VALOR\s*TOTAL/,
    /TOTAL\s*(A\s*PAGAR|GERAL|R\$)/,
    /\bTOTAL\b/,
];
const NOT_TOTAL = /SUBTOTAL|ITENS|QTD|QUANTIDADE|TRIBUT|IMPOSTO|DESCONTO|ACRESCIMO|TROCO|LEI\s*12/;
const NOT_FALLBACK_AMOUNT = /TROCO|DINHEIRO|RECEBIDO|TRIBUT|IMPOSTO|LEI\s*12|CNPJ|CPF/;
const DATE_HINT = /EMISS|DATA/;

const NOT_MERCHANT = /CNPJ|CPF|\bIE\b|I\.E|INSCRI|CUPOM|NOTA|NFC|NF-?E|DANFE|DOCUMENTO|CONSUMIDOR|EXTRATO|\bSAT\b|\bRUA\b|\bR\.|\bAV\b|AV\.|AVENIDA|RODOVIA|ESTRADA|ALAMEDA|\bCEP\b|BAIRRO|FONE|TEL\b|TELEFONE|WWW|HTTP|@/;
const COMPANY_SUFFIX = /\s+(LTDA\.?|ME|EPP|EIRELI|S\/A|S\.A\.?|SA|MEI)\b.*$/i;
const LOWERCASE_WORDS = new Set(["de", "da", "do", "das", "dos", "e"]);
const MAX_MERCHANT_LINES = 6;
const MAX_NAME_LENGTH = 60;

function toLine(line: OcrLine): Line {
    return { text: line.text.trim(), upper: stripAccents(line.text).toUpperCase(), frame: line.frame };
}

function sortInReadingOrder(lines: Line[]): Line[] {
    if (!lines.every((line) => line.frame)) return lines;
    return [...lines].sort((a, b) => {
        const rowTolerance = Math.min(a.frame!.height, b.frame!.height) / 2;
        const topDifference = a.frame!.top - b.frame!.top;
        return Math.abs(topDifference) > rowTolerance ? topDifference : a.frame!.left - b.frame!.left;
    });
}

export function parseAmounts(text: string): number[] {
    return [...text.matchAll(MONEY_PATTERN)].map(
        ([, whole, cents]) => Number(whole.replace(/\./g, "")) * 100 + Number(cents)
    );
}

function lastAmount(line: Line): number | null {
    const amounts = parseAmounts(line.text);
    return amounts.length > 0 ? amounts[amounts.length - 1] : null;
}

function sameRowAmount(label: Line, lines: Line[]): number | null {
    if (!label.frame) return null;
    const labelCenter = label.frame.top + label.frame.height / 2;

    const candidates = lines
        .filter((line) => line !== label && line.frame && line.frame.left > label.frame!.left)
        .filter((line) => {
            const center = line.frame!.top + line.frame!.height / 2;
            return Math.abs(center - labelCenter) <= label.frame!.height * 0.75;
        })
        .sort((a, b) => a.frame!.left - b.frame!.left);

    for (const candidate of candidates) {
        const amount = lastAmount(candidate);
        if (amount !== null) return amount;
    }
    return null;
}

function findTotal(lines: Line[]): number | null {
    for (const label of TOTAL_LABELS) {
        for (let index = 0; index < lines.length; index++) {
            const line = lines[index];
            if (!label.test(line.upper) || NOT_TOTAL.test(line.upper)) continue;

            const amount = lastAmount(line)
                ?? sameRowAmount(line, lines)
                ?? (lines[index + 1] ? lastAmount(lines[index + 1]) : null);
            if (amount !== null && amount > 0) return amount;
        }
    }

    const fallback = lines
        .filter((line) => !NOT_FALLBACK_AMOUNT.test(line.upper))
        .flatMap((line) => parseAmounts(line.text));
    return fallback.length > 0 ? Math.max(...fallback) : null;
}

function toISODate(day: string, month: string, year: string): string | null {
    const fullYear = year.length === 2 ? `20${year}` : year;
    const d = Number(day);
    const m = Number(month);
    const y = Number(fullYear);
    if (m < 1 || m > 12 || d < 1 || y < 2000 || y > 2099) return null;
    if (d > new Date(y, m, 0).getDate()) return null;
    return `${fullYear}-${month}-${day}`;
}

function findDate(lines: Line[], today: string): string | null {
    const datesIn = (line: Line) =>
        [...line.upper.matchAll(DATE_PATTERN)]
            .map(([, day, month, year]) => toISODate(day, month, year))
            .filter((date): date is string => date !== null && date <= today);

    const hinted = lines.filter((line) => DATE_HINT.test(line.upper)).flatMap(datesIn);
    if (hinted.length > 0) return hinted[0];

    return lines.flatMap(datesIn)[0] ?? null;
}

function toTitleCase(text: string): string {
    return text
        .toLowerCase()
        .split(/\s+/)
        .map((word, index) =>
            index > 0 && LOWERCASE_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");
}

function findMerchant(lines: Line[]): string | null {
    for (const line of lines.slice(0, MAX_MERCHANT_LINES)) {
        if (NOT_MERCHANT.test(line.upper)) continue;

        const letters = (line.upper.match(/[A-Z]/g) ?? []).length;
        const digits = (line.upper.match(/\d/g) ?? []).length;
        if (letters < 3 || digits > letters) continue;

        const cleaned = line.text.replace(COMPANY_SUFFIX, "").replace(/[^\p{L}\p{N}&'\s.-]/gu, " ").replace(/\s+/g, " ").trim();
        if (cleaned.length < 3) continue;

        return toTitleCase(cleaned).slice(0, MAX_NAME_LENGTH).trim();
    }
    return null;
}

export function parseReceipt(ocrLines: OcrLine[], today: string): ReceiptData {
    const lines = sortInReadingOrder(ocrLines.map(toLine).filter((line) => line.text.length > 0));

    return {
        merchantName: findMerchant(lines),
        totalCents: findTotal(lines),
        date: findDate(lines, today),
    };
}
