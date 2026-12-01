import { loadFreshDatabase } from "../../test/freshDatabase";

jest.mock("expo-sqlite", () => require("../../test/expoSqliteMock"));
jest.mock("expo-crypto", () => ({ randomUUID: () => require("crypto").randomUUID() }));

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
        const { db } = loadFreshDatabase();
        db.initDatabase();
        expect(db.db.getAllSync<{ name: string }>("SELECT name FROM categories ORDER BY name")).toEqual([
            { name: "Geral" },
            { name: "Salário" },
        ]);
    });
});
