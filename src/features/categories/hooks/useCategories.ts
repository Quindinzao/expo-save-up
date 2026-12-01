import { useLiveQuery } from "../../../shared/database/useLiveQuery";
import { categoriesRepository, CategoryType } from "../data/categoriesRepository";

export function useCategoriesByType(type: CategoryType) {
    return useLiveQuery(() => categoriesRepository.getByType(type), [type], ["categories"]);
}

export function useCategoriesWithUsage() {
    return useLiveQuery(() => categoriesRepository.getAllWithUsage(), [], ["categories", "records"]);
}
