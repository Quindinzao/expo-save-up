import { suggestCategory } from "../domain/categorySuggestion";

const categories = [
    { id: "1", name: "Geral" },
    { id: "m", name: "Mercado" },
    { id: "a", name: "Alimentação" },
    { id: "t", name: "Transporte" },
    { id: "s", name: "Saúde" },
    { id: "p", name: "Pet" },
];

describe("suggestCategory", () => {
    it("matches the merchant name against related keywords", () => {
        expect(suggestCategory("Supermercado Bom Preço", "", categories)).toBe("m");
        expect(suggestCategory("Drogaria São Paulo", "", categories)).toBe("s");
        expect(suggestCategory("Restaurante Sabor Caseiro", "", categories)).toBe("a");
    });

    it("weights the merchant above products listed in the receipt", () => {
        const text = "SUPERMERCADO BOM PRECO\nCAFE TORRADO\nPAO DE QUEIJO RESTAURANTE";
        expect(suggestCategory("Supermercado Bom Preço", text, categories)).toBe("m");
    });

    it("uses the document text when the merchant name is generic", () => {
        expect(suggestCategory("Comercial ABC", "GASOLINA COMUM 40,000 L", categories)).toBe("t");
    });

    it("only matches whole words", () => {
        expect(suggestCategory("Petrobras Distribuidora", "", categories)).toBeNull();
    });

    it("returns null when nothing matches", () => {
        expect(suggestCategory("Loja Qualquer", "ITEM 10,00", categories)).toBeNull();
    });
});
