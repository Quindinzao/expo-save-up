import { buildBackupJson, buildRecordsCsv } from "../backupFormat";
import type { RecordWithCategory } from "../../database/repositories/recordsRepository";

const record = (overrides: Partial<RecordWithCategory> = {}): RecordWithCategory => ({
    id: "r1",
    user_id: "1",
    category_id: "1",
    date: "2026-01-31",
    name: "Aluguel",
    description: "",
    amount: 150_000,
    type: "outgoing",
    repeat: "monthly",
    repeat_until: "2026-12-31",
    created_at: "2026-01-01T00:00:00.000Z",
    edited_at: null,
    category_name: "Moradia",
    category_icon: "home",
    category_color: "#FFB700",
    ...overrides,
});

describe("buildRecordsCsv", () => {
    it("creates a semicolon separated sheet with a UTF-8 BOM", () => {
        const csv = buildRecordsCsv([record()]);
        const [header, row] = csv.replace("﻿", "").split("\r\n");

        expect(csv.startsWith("﻿")).toBe(true);
        expect(header).toBe("Data;Nome;Descrição;Categoria;Tipo;Valor (R$);Repetição;Repetir até");
        expect(row).toBe("31/01/2026;Aluguel;;Moradia;Saída;1500,00;Mensalmente;31/12/2026");
    });

    it("escapes separators and quotes", () => {
        const csv = buildRecordsCsv([record({ name: 'Feira; "orgânicos"', type: "incoming", repeat: null, repeat_until: null })]);
        expect(csv.split("\r\n")[1]).toBe('31/01/2026;"Feira; ""orgânicos""";;Moradia;Entrada;1500,00;;');
    });
});

describe("buildBackupJson", () => {
    it("includes every table without the joined category columns", () => {
        const json = JSON.parse(
            buildBackupJson(
                {
                    user: { id: "1", name: "Ana", profession: "Dev" },
                    categories: [{ id: "1", name: "Moradia", icon: "home", color: "#FFB700", type: "outgoing" }],
                    records: [record()],
                    exceptions: [{ record_id: "r1", date: "2026-03-31" }],
                },
                new Date("2026-11-30T12:00:00.000Z")
            )
        );

        expect(json.exported_at).toBe("2026-11-30T12:00:00.000Z");
        expect(json.amounts_in_cents).toBe(true);
        expect(json.records[0]).not.toHaveProperty("category_name");
        expect(json.records[0].amount).toBe(150_000);
        expect(json.record_exceptions).toEqual([{ record_id: "r1", date: "2026-03-31" }]);
    });
});
