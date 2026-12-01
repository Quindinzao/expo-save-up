import { OcrLine, parseAmounts, parseReceipt } from "../domain/receiptParser";

const TODAY = "2026-12-01";

const lines = (text: string): OcrLine[] => text.trim().split("\n").map((line) => ({ text: line.trim() }));

const at = (text: string, top: number, left: number, width = 200, height = 20): OcrLine => ({
    text,
    frame: { top, left, width, height },
});

describe("parseAmounts", () => {
    it("reads Brazilian and dotted formats in cents", () => {
        expect(parseAmounts("R$ 1.234,56")).toEqual([123456]);
        expect(parseAmounts("45,90 e 12.50")).toEqual([4590, 1250]);
        expect(parseAmounts("CNPJ 12.345.678/0001-90")).toEqual([]);
    });
});

describe("parseReceipt", () => {
    it("reads a supermarket NFC-e", () => {
        const receipt = parseReceipt(
            lines(`
                SUPERMERCADO BOM PREÇO LTDA
                CNPJ: 12.345.678/0001-90 IE: 123456789
                RUA DAS FLORES, 123 - CENTRO
                DOCUMENTO AUXILIAR DA NOTA FISCAL DE CONSUMIDOR ELETRÔNICA
                001 ARROZ TIPO 1 5KG 1 UN 24,90 24,90
                002 CAFE TORRADO 500G 2 UN 15,50 31,00
                QTD. TOTAL DE ITENS 3
                VALOR TOTAL R$ 55,90
                DESCONTO R$ 0,00
                VALOR A PAGAR R$ 55,90
                CARTAO DE DEBITO 55,90
                EMISSÃO: 14/11/2026 18:32:10
                Valor aproximado dos tributos R$ 8,12 (Lei 12.741/2012)
            `),
            TODAY
        );

        expect(receipt).toEqual({ merchantName: "Supermercado Bom Preço", totalCents: 5590, date: "2026-11-14" });
    });

    it("pairs a total label with an amount in a separate block on the same row", () => {
        const receipt = parseReceipt(
            [
                at("Restaurante Sabor Caseiro", 10, 20, 300),
                at("CNPJ 98.765.432/0001-10", 40, 20, 300),
                at("Prato executivo", 100, 20),
                at("VALOR A PAGAR R$", 300, 20),
                at("Data: 03/11/26", 360, 20),
                at("42,00", 100, 400, 60),
                at("89,70", 303, 400, 60),
            ],
            TODAY
        );

        expect(receipt).toEqual({ merchantName: "Restaurante Sabor Caseiro", totalCents: 8970, date: "2026-11-03" });
    });

    it("reads the amount on the next line when the label stands alone", () => {
        const receipt = parseReceipt(lines("POSTO SHELL\nTOTAL\n150,00\n10/10/2026"), TODAY);
        expect(receipt.totalCents).toBe(15000);
    });

    it("falls back to the largest amount, ignoring cash and change", () => {
        const receipt = parseReceipt(
            lines(`
                Padaria Pão Quente
                Pão francês 7,50
                Leite 5,99
                Dinheiro 50,00
                Troco 36,51
            `),
            TODAY
        );

        expect(receipt.totalCents).toBe(750);
    });

    it("ignores subtotals and tax lines when looking for the total", () => {
        const receipt = parseReceipt(lines("LOJA X\nSUBTOTAL 100,00\nTOTAL R$ 90,00"), TODAY);
        expect(receipt.totalCents).toBe(9000);
    });

    it("prefers the emission date and skips future or invalid dates", () => {
        const receipt = parseReceipt(
            lines(`
                FARMACIA SAUDE
                Validade 10/01/2027
                Data 31/02/2026
                Emissão 20/11/2026 10:00
            `),
            TODAY
        );

        expect(receipt.date).toBe("2026-11-20");
    });

    it("returns nulls when nothing is recognizable", () => {
        expect(parseReceipt(lines("@@@\n---"), TODAY)).toEqual({ merchantName: null, totalCents: null, date: null });
    });
});
