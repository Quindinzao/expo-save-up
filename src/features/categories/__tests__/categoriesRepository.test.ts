import type { RecordInput } from "../../records/data/recordsRepository";
import { loadFreshDatabase } from "../../../shared/test/freshDatabase";

jest.mock("expo-sqlite", () => require("../../../shared/test/expoSqliteMock"));
jest.mock("expo-crypto", () => ({ randomUUID: () => require("crypto").randomUUID() }));

const rent: RecordInput = {
    category_id: "1",
    name: "Aluguel",
    description: "",
    amount: 150_000,
    type: "outgoing",
    date: "2026-01-31",
    repeat: "monthly",
    repeat_until: null,
};

describe("categories", () => {
    it("moves records to the default category when deleting", () => {
        const modules = loadFreshDatabase();
        modules.db.initDatabase();
        const marketId = modules.categories.insert({ name: "Mercado", icon: "cart", color: "#FF5733", type: "outgoing" });
        const recordId = modules.records.insert({ ...rent, category_id: marketId, repeat: null });

        modules.categories.deleteAndReassign(modules.categories.getById(marketId)!);

        expect(modules.categories.getById(marketId)).toBeNull();
        expect(modules.records.getAllWithCategories().find((r) => r.id === recordId)?.category_name).toBe("Geral");
        expect(() => modules.categories.deleteAndReassign(modules.categories.getById("1")!)).toThrow();
    });
});
