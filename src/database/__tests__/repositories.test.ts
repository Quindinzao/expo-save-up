import type { RecordInput } from "../repositories/recordsRepository";

jest.mock("expo-sqlite", () => require("../../test/expoSqliteMock"));
jest.mock("expo-crypto", () => ({ randomUUID: () => require("crypto").randomUUID() }));

type Modules = {
    db: typeof import("../db");
    records: typeof import("../repositories/recordsRepository").recordsRepository;
    categories: typeof import("../repositories/categoryRepository").categoriesRepository;
};

function loadFreshDatabase(): Modules {
    let modules!: Modules;
    jest.isolateModules(() => {
        modules = {
            db: require("../db"),
            records: require("../repositories/recordsRepository").recordsRepository,
            categories: require("../repositories/categoryRepository").categoriesRepository,
        };
    });
    return modules;
}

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

describe("migrations", () => {
    it("converts legacy REAL amounts to cents", () => {
        const { db } = loadFreshDatabase();
        db.db.execSync(`
            CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT NOT NULL, profession TEXT);
            CREATE TABLE categories (id TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT, color TEXT, type TEXT NOT NULL DEFAULT 'outgoing', created_at TEXT NOT NULL);
            CREATE TABLE records (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, category_id TEXT NOT NULL, date TEXT NOT NULL, name TEXT NOT NULL, description TEXT, amount REAL NOT NULL, type TEXT NOT NULL DEFAULT 'outgoing', repeat TEXT, repeat_until TEXT, created_at TEXT NOT NULL, edited_at TEXT);
            INSERT INTO users VALUES ('1', 'Ana', 'Dev');
            INSERT INTO categories VALUES ('1', 'Geral', 'cash', '#FFB700', 'outgoing', 'x');
            INSERT INTO records VALUES ('a', '1', '1', '2026-01-10', 'Feira', NULL, 1234.56, 'outgoing', NULL, NULL, 'x', '');
            INSERT INTO records VALUES ('b', '1', '1', '2026-01-11', 'Café', NULL, 0.1 + 0.2, 'outgoing', NULL, NULL, 'x', NULL);
        `);

        db.initDatabase();
        db.initDatabase();

        expect(db.db.getFirstSync<{ user_version: number }>("PRAGMA user_version")?.user_version).toBe(2);
        expect(db.db.getAllSync("SELECT id, amount, edited_at FROM records ORDER BY id")).toEqual([
            { id: "a", amount: 123456, edited_at: null },
            { id: "b", amount: 30, edited_at: null },
        ]);
    });

    it("creates default data on a fresh install", () => {
        const { db, categories } = loadFreshDatabase();
        db.initDatabase();
        expect(categories.getAll().map((c) => c.name).sort()).toEqual(["Geral", "Salário"]);
    });
});

describe("recurring records", () => {
    let modules: Modules;
    let id: string;

    const current = () => modules.db.db.getFirstSync<import("../repositories/recordsRepository").TransactionRecord>(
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
