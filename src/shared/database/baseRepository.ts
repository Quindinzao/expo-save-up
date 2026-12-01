import type { SQLiteDatabase } from "expo-sqlite";

export function createBaseRepository<T>(table: string, db: SQLiteDatabase) {
    return {
        getAll: (): T[] => {
            return db.getAllSync<T>(`SELECT * FROM ${table}`);
        },

        getById: (id: string): T | null => {
            return db.getFirstSync<T>(`SELECT * FROM ${table} WHERE id = ?`, [id]);
        },

        delete: (id: string) => {
            db.runSync(`DELETE FROM ${table} WHERE id = ?`, [id]);
        },
    };
}
