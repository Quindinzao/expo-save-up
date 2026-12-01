import { formatCentsAsDecimal, maskCurrencyInput, parseCurrencyInput } from "../currency";

describe("currency utils", () => {
    it("masks typed digits as BRL amounts", () => {
        expect(maskCurrencyInput("")).toBe("");
        expect(maskCurrencyInput("5")).toBe("0,05");
        expect(maskCurrencyInput("500")).toBe("5,00");
        expect(maskCurrencyInput("123456")).toBe("1.234,56");
        expect(maskCurrencyInput("0001")).toBe("0,01");
    });

    it("parses masked input into cents", () => {
        expect(parseCurrencyInput("1.234,56")).toBe(123456);
        expect(parseCurrencyInput("0,30")).toBe(30);
        expect(parseCurrencyInput("")).toBe(0);
    });

    it("keeps round trips exact", () => {
        expect(parseCurrencyInput(maskCurrencyInput(String(150000)))).toBe(150000);
    });

    it("formats cents as plain decimals for spreadsheets", () => {
        expect(formatCentsAsDecimal(123456)).toBe("1234,56");
        expect(formatCentsAsDecimal(5)).toBe("0,05");
    });
});
