import type { RecordWithOccurrences } from "../../records/data/recordsRepository";
import { formatCents } from "../../../shared/utils/currency";

export interface CategorySpending {
    id: string;
    name: string;
    icon: string;
    color: string;
    amount: number;
}

export interface MonthSpending {
    income: number;
    outcome: number;
    categories: CategorySpending[];
}

export interface Insights {
    topCategories: CategorySpending[];
    totalOutcome: number;
    averageOutcome: number | null;
    suggestions: string[];
}

const TOTAL_VARIATION_THRESHOLD = 0.1;
const CATEGORY_INCREASE_THRESHOLD = 0.2;
const MIN_CATEGORY_INCREASE = 5_000;
const MAX_CATEGORY_ALERTS = 2;

const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;

export function summarizeSpending(records: RecordWithOccurrences[]): MonthSpending {
    const categories = new Map<string, CategorySpending>();
    let income = 0;
    let outcome = 0;

    for (const record of records) {
        if (record.type === "incoming") {
            income += record.total_amount;
            continue;
        }

        outcome += record.total_amount;
        const category = categories.get(record.category_id) ?? {
            id: record.category_id,
            name: record.category_name,
            icon: record.category_icon,
            color: record.category_color,
            amount: 0,
        };
        category.amount += record.total_amount;
        categories.set(record.category_id, category);
    }

    return {
        income,
        outcome,
        categories: [...categories.values()].sort((a, b) => b.amount - a.amount),
    };
}

function describePeriod(months: number): string {
    return months === 1 ? "do último mês" : `dos últimos ${months} meses`;
}

function categoryAlerts(current: MonthSpending, history: MonthSpending[]): string[] {
    const averages = new Map<string, number>();
    for (const month of history) {
        for (const category of month.categories) {
            averages.set(category.id, (averages.get(category.id) ?? 0) + category.amount / history.length);
        }
    }

    return current.categories
        .map((category) => {
            const average = averages.get(category.id) ?? 0;
            return { category, average, increase: category.amount - average };
        })
        .filter(({ average, increase }) =>
            increase >= MIN_CATEGORY_INCREASE &&
            (average === 0 || increase / average >= CATEGORY_INCREASE_THRESHOLD)
        )
        .sort((a, b) => b.increase - a.increase)
        .slice(0, MAX_CATEGORY_ALERTS)
        .map(({ category, average, increase }) =>
            average === 0
                ? `Você gastou ${formatCents(category.amount)} com "${category.name}", algo que não aparecia nos meses anteriores.`
                : `Os gastos com "${category.name}" subiram ${formatPercent(increase / average)} em relação à sua média (${formatCents(Math.round(average))} → ${formatCents(category.amount)}).`
        );
}

export function buildInsights(current: MonthSpending, previousMonths: MonthSpending[]): Insights {
    const history = previousMonths.filter((month) => month.outcome > 0);
    const averageOutcome = history.length > 0
        ? Math.round(history.reduce((sum, month) => sum + month.outcome, 0) / history.length)
        : null;

    const suggestions: string[] = [];

    if (current.outcome === 0) {
        suggestions.push("Você ainda não tem gastos registrados neste mês.");
    } else if (averageOutcome === null) {
        suggestions.push("Ainda não há meses anteriores com gastos para comparar. Continue registrando para acompanhar sua evolução.");
    } else {
        const variation = (current.outcome - averageOutcome) / averageOutcome;
        const period = describePeriod(history.length);

        if (variation > TOTAL_VARIATION_THRESHOLD) {
            suggestions.push(`Seus gastos deste mês (${formatCents(current.outcome)}) estão ${formatPercent(variation)} acima da sua média ${period} (${formatCents(averageOutcome)}).`);
        } else if (variation < -TOTAL_VARIATION_THRESHOLD) {
            suggestions.push(`Bom trabalho! Seus gastos deste mês (${formatCents(current.outcome)}) estão ${formatPercent(-variation)} abaixo da sua média ${period} (${formatCents(averageOutcome)}).`);
        } else {
            suggestions.push(`Seus gastos deste mês estão próximos da sua média ${period} (${formatCents(averageOutcome)}).`);
        }

        suggestions.push(...categoryAlerts(current, history));
    }

    const top = current.categories[0];
    if (top && current.outcome > 0) {
        suggestions.push(`"${top.name}" representa ${formatPercent(top.amount / current.outcome)} dos seus gastos deste mês.`);
    }

    if (current.income > 0) {
        const balance = current.income - current.outcome;
        suggestions.push(
            balance < 0
                ? `Você gastou ${formatCents(-balance)} a mais do que recebeu neste mês.`
                : `Você está guardando ${formatPercent(balance / current.income)} do que recebeu neste mês (${formatCents(balance)}).`
        );
    }

    return {
        topCategories: current.categories,
        totalOutcome: current.outcome,
        averageOutcome,
        suggestions,
    };
}
