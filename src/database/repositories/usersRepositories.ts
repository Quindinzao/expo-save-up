import { db } from "../db";
import { createBaseRepository } from "./baseRepository";

export const DEFAULT_USER_ID = "1";

export interface User {
    id: string;
    name: string;
    profession: string;
}

const base = createBaseRepository<User>("users", db);

export const usersRepository = {
    getCurrent: (): User | null => base.getById(DEFAULT_USER_ID),

    update: (user: User) => {
        db.runSync(
            `UPDATE users SET name = ?, profession = ? WHERE id = ?`,
            [user.name, user.profession, user.id]
        );
    },
};
