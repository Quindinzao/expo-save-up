export type FreshDatabase = {
    db: typeof import("../database/db");
    records: typeof import("../../features/records/data/recordsRepository").recordsRepository;
    categories: typeof import("../../features/categories/data/categoriesRepository").categoriesRepository;
};

export function loadFreshDatabase(): FreshDatabase {
    let modules!: FreshDatabase;
    jest.isolateModules(() => {
        modules = {
            db: require("../database/db"),
            records: require("../../features/records/data/recordsRepository").recordsRepository,
            categories: require("../../features/categories/data/categoriesRepository").categoriesRepository,
        };
    });
    return modules;
}
