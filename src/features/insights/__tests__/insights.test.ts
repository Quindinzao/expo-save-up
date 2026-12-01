import { buildInsights, MonthSpending } from "../domain/insights";

const category = (id: string, name: string, amount: number) => ({
    id,
    name,
    icon: "cart",
    color: "#FF5733",
    amount,
});

const month = (income: number, categories: ReturnType<typeof category>[]): MonthSpending => ({
    income,
    outcome: categories.reduce((sum, c) => sum + c.amount, 0),
    categories: [...categories].sort((a, b) => b.amount - a.amount),
});

describe("buildInsights", () => {
    it("explains when there is no history to compare", () => {
        const result = buildInsights(month(0, [category("1", "Mercado", 50_000)]), [month(0, []), month(0, [])]);
        expect(result.averageOutcome).toBeNull();
        expect(result.suggestions[0]).toMatch(/Ainda não há meses anteriores/);
    });

    it("compares spending with the average of previous months that had expenses", () => {
        const history = [month(0, [category("1", "Mercado", 100_000)]), month(0, []), month(0, [category("1", "Mercado", 100_000)])];
        const result = buildInsights(month(0, [category("1", "Mercado", 150_000)]), history);

        expect(result.averageOutcome).toBe(100_000);
        expect(result.suggestions[0]).toMatch(/50% acima da sua média dos últimos 2 meses/);
    });

    it("praises spending below the average", () => {
        const result = buildInsights(
            month(0, [category("1", "Mercado", 70_000)]),
            [month(0, [category("1", "Mercado", 100_000)])]
        );
        expect(result.suggestions[0]).toMatch(/30% abaixo da sua média do último mês/);
    });

    it("flags categories that grew above the threshold", () => {
        const result = buildInsights(
            month(0, [category("1", "Mercado", 100_000), category("2", "Lazer", 40_000), category("3", "Viagem", 30_000)]),
            [month(0, [category("1", "Mercado", 100_000), category("2", "Lazer", 20_000)])]
        );

        expect(result.suggestions.some((s) => s.includes('"Lazer" subiram 100%'))).toBe(true);
        expect(result.suggestions.some((s) => s.includes('"Viagem", algo que não aparecia'))).toBe(true);
        expect(result.suggestions.some((s) => s.includes('"Mercado" subiram'))).toBe(false);
    });

    it("reports savings rate and overspending", () => {
        const saving = buildInsights(month(200_000, [category("1", "Mercado", 150_000)]), []);
        expect(saving.suggestions.some((s) => s.includes("guardando 25%"))).toBe(true);

        const overspending = buildInsights(month(100_000, [category("1", "Mercado", 150_000)]), []);
        expect(overspending.suggestions.some((s) => s.includes("a mais do que recebeu"))).toBe(true);
    });
});
