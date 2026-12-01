import { db } from "../db";
import { createBaseRepository } from "./baseRepository";
import { newId } from "../../utils/id";

const base = createBaseRepository("categories", db);

export type CategoryType = "incoming" | "outgoing";

export interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: CategoryType;
}

export interface CategoryWithUsage extends Category {
    records_count: number;
}

export type CategoryInput = Omit<Category, "id">;

export const DEFAULT_CATEGORY_IDS: Record<CategoryType, string> = {
    outgoing: "1",
    incoming: "2",
};

export function isDefaultCategory(id: string): boolean {
    return Object.values(DEFAULT_CATEGORY_IDS).includes(id);
}

export const categoriesRepository = {
    ...base,

    getAll: (): Category[] => {
        return db.getAllSync<Category>(`SELECT * FROM categories`);
    },

    getById: (id: string): Category | null => {
        return db.getFirstSync<Category>(`SELECT * FROM categories WHERE id = ?`, [id]);
    },

    getByType: (type: CategoryType): Category[] => {
        return db.getAllSync<Category>(`SELECT * FROM categories WHERE type = ?`, [type]);
    },

    getAllWithUsage: (): CategoryWithUsage[] => {
        return db.getAllSync<CategoryWithUsage>(
            `SELECT c.*, COUNT(r.id) AS records_count
             FROM categories c
             LEFT JOIN records r ON r.category_id = c.id
             GROUP BY c.id
             ORDER BY c.name COLLATE NOCASE`
        );
    },

    countRecords: (id: string): number => {
        const result = db.getFirstSync<{ total: number }>(
            `SELECT COUNT(*) AS total FROM records WHERE category_id = ?`,
            [id]
        );
        return result?.total ?? 0;
    },

    insert: (category: CategoryInput): string => {
        const id = newId();
        db.runSync(
            `INSERT INTO categories (id, name, icon, color, type, created_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, category.name, category.icon, category.color, category.type, new Date().toISOString()]
        );
        return id;
    },

    update: (category: Category) => {
        db.runSync(
            `UPDATE categories
             SET name = ?, icon = ?, color = ?, type = ?
             WHERE id = ?`,
            [category.name, category.icon, category.color, category.type, category.id]
        );
    },

    deleteAndReassign: (category: Category) => {
        if (isDefaultCategory(category.id)) {
            throw new Error("Default categories cannot be deleted");
        }

        db.withTransactionSync(() => {
            db.runSync(
                `UPDATE records SET category_id = ? WHERE category_id = ?`,
                [DEFAULT_CATEGORY_IDS[category.type], category.id]
            );
            db.runSync(`DELETE FROM categories WHERE id = ?`, [category.id]);
        });
    },
};
