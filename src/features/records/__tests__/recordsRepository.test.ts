import type { RecordInput } from "../data/recordsRepository";
import { FreshDatabase, loadFreshDatabase } from "../../../shared/test/freshDatabase";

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

describe("recurring records", () => {
    let modules: FreshDatabase;
    let id: string;

    const current = () => modules.db.db.getFirstSync<import("../data/recordsRepository").TransactionRecord>(
        "SELECT * FROM records WHERE id = ?", [id]
    )!;
    const outgoingDays = (month: string) =>
        modules.records.getMonthSummary(month).days
            .filter((day) => day.totalOutcome > 0)
            .map((day) => `${day.date}:${day.totalOutcome}`);

    beforeEach(() => {
        modules = loadFreshDatabase();
        modules.db.initDatabase();
        id = modules.records.insert(rent);
    });

    it("uses UUIDs and clamps to the end of the month", () => {
        expect(id).toMatch(/^[0-9a-f-]{36}$/);
        expect(outgoingDays("2026-02")).toEqual(["2026-02-28:150000"]);
    });

    it("deletes a single occurrence", () => {
        modules.records.deleteWithScope(current(), "2026-03-31", "single");
        expect(outgoingDays("2026-03")).toEqual([]);
        expect(modules.records.getByDate("2026-03-31")).toHaveLength(0);
        expect(outgoingDays("2026-04")).toEqual(["2026-04-30:150000"]);
    });

    it("edits a single occurrence", () => {
        modules.records.updateWithScope(current(), { ...rent, amount: 200_000, date: "2026-04-30" }, "2026-04-30", "single");
        expect(outgoingDays("2026-04")).toEqual(["2026-04-30:200000"]);
        expect(outgoingDays("2026-05")).toEqual(["2026-05-31:150000"]);
    });

    it("deletes this and following occurrences", () => {
        modules.records.deleteWithScope(current(), "2026-07-31", "following");
        expect(current().repeat_until).toBe("2026-07-30");
        expect(outgoingDays("2026-06")).toEqual(["2026-06-30:150000"]);
        expect(outgoingDays("2026-07")).toEqual([]);
    });

    it("edits this and following occurrences", () => {
        modules.records.updateWithScope(current(), { ...rent, amount: 170_000, date: "2026-05-31" }, "2026-05-31", "following");
        expect(current().repeat_until).toBe("2026-05-30");
        expect(outgoingDays("2026-04")).toEqual(["2026-04-30:150000"]);
        expect(outgoingDays("2026-05")).toEqual(["2026-05-31:170000"]);
    });

    it("keeps exceptions aligned when all occurrences move", () => {
        modules.records.deleteWithScope(current(), "2026-04-30", "single");
        modules.records.updateWithScope(current(), { ...rent, date: "2026-05-30" }, "2026-05-31", "all");

        expect(current().date).toBe("2026-01-30");
        expect(outgoingDays("2026-04")).toEqual([]);
        expect(outgoingDays("2026-05")).toEqual(["2026-05-30:150000"]);
    });

    it("removes exceptions together with the record", () => {
        modules.records.deleteWithScope(current(), "2026-03-31", "single");
        modules.records.deleteWithScope(current(), "2026-02-28", "all");
        expect(modules.records.getAllExceptions()).toEqual([]);
    });

    it("aggregates the whole year in one pass", () => {
        const year = modules.records.getYearlyTotalsGroupedByMonth("2026");
        expect(year).toHaveLength(12);
        expect(year.every((month) => month.outcome === 150_000)).toBe(true);
    });
});
