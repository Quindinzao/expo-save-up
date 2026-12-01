import { initialRecordFormValues, RecordFormValues, validateRecordForm } from "../domain/recordForm";

const values = (overrides: Partial<RecordFormValues> = {}): RecordFormValues => ({
    ...initialRecordFormValues(undefined, "2026-03-10"),
    name: "Mercado",
    amountText: "12.345",
    categoryId: "1",
    ...overrides,
});

describe("validateRecordForm", () => {
    it("builds the record input in cents", () => {
        const result = validateRecordForm(values({ name: "  Mercado  " }));
        expect(result).toEqual({
            ok: true,
            input: {
                category_id: "1",
                name: "Mercado",
                description: "",
                amount: 12345,
                type: "outgoing",
                date: "2026-03-10",
                repeat: null,
                repeat_until: null,
            },
        });
    });

    it.each([
        [{ name: " " }, "Informe o nome do registro."],
        [{ categoryId: "" }, "Selecione uma categoria."],
        [{ amountText: "0,00" }, "Informe um valor maior que zero."],
        [{ repeat: "monthly" as const, repeatUntil: "2026-03-09" }, "A data final da repetição deve ser igual ou posterior à data do registro."],
    ])("rejects invalid values %j", (overrides, message) => {
        const result = validateRecordForm(values(overrides));
        expect(result.ok).toBe(false);
        expect(!result.ok && result.error.message).toBe(message);
    });

    it("drops repeat_until when the record does not repeat", () => {
        const result = validateRecordForm(values({ repeat: null, repeatUntil: "2026-12-31" }));
        expect(result.ok && result.input.repeat_until).toBeNull();
    });

    it("prefills values from an existing record", () => {
        const initial = initialRecordFormValues(
            {
                id: "r1",
                user_id: "1",
                category_id: "2",
                date: "2026-01-05",
                name: "Salário",
                description: "Empresa",
                amount: 500_000,
                type: "incoming",
                repeat: "monthly",
                repeat_until: null,
                created_at: "",
            },
            "2026-03-05"
        );

        expect(initial).toMatchObject({ type: "incoming", amountText: "500000", date: "2026-03-05", description: "Empresa" });
    });
});
