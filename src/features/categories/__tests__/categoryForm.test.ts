import { describeDeletion, validateCategoryForm } from "../domain/categoryForm";
import type { Category } from "../data/categoriesRepository";

const market: Category = { id: "abc", name: "Mercado", icon: "cart", color: "#FF5733", type: "outgoing" };

describe("validateCategoryForm", () => {
    it("applies default icon and color", () => {
        const result = validateCategoryForm({ type: "outgoing", name: " Lazer ", icon: "", color: "" }, "#FFB700");
        expect(result).toEqual({
            ok: true,
            input: { name: "Lazer", icon: "tag", color: "#FFB700", type: "outgoing" },
        });
    });

    it("requires a name", () => {
        const result = validateCategoryForm({ type: "outgoing", name: "", icon: "", color: "" }, "#FFB700");
        expect(!result.ok && result.error.message).toBe("Informe o nome da categoria.");
    });

    it("blocks type changes for default categories or categories in use", () => {
        const changed = { ...market, type: "incoming" as const };

        const asDefault = validateCategoryForm(changed, "#FFB700", { category: market, isDefault: true, recordsCount: 0 });
        expect(!asDefault.ok && asDefault.error.message).toMatch(/categoria padrão/);

        const inUse = validateCategoryForm(changed, "#FFB700", { category: market, isDefault: false, recordsCount: 2 });
        expect(!inUse.ok && inUse.error.message).toMatch(/já possui registros/);

        const unused = validateCategoryForm(changed, "#FFB700", { category: market, isDefault: false, recordsCount: 0 });
        expect(unused.ok).toBe(true);
    });
});

describe("describeDeletion", () => {
    it("mentions how many records will be moved", () => {
        expect(describeDeletion(0, "Geral")).toBe("Tem certeza que deseja excluir esta categoria?");
        expect(describeDeletion(1, "Geral")).toBe('1 registro será movido para a categoria "Geral". Deseja continuar?');
        expect(describeDeletion(3, "Geral")).toBe('3 registros serão movidos para a categoria "Geral". Deseja continuar?');
    });
});
