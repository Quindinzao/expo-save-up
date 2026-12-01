import type { Category, CategoryInput, CategoryType } from "../data/categoriesRepository";
import type { FormResult } from "../../../shared/types/form";

export interface CategoryFormValues {
    type: CategoryType;
    name: string;
    icon: string;
    color: string;
}

export type CategoryFormResult = FormResult<CategoryInput>;

interface EditingContext {
    category: Category;
    isDefault: boolean;
    recordsCount: number;
}

export const DEFAULT_CATEGORY_ICON = "tag";

export function initialCategoryFormValues(category: Category | undefined): CategoryFormValues {
    return {
        type: category?.type ?? "outgoing",
        name: category?.name ?? "",
        icon: category?.icon ?? "",
        color: category?.color ?? "",
    };
}

export function validateCategoryForm(
    values: CategoryFormValues,
    fallbackColor: string,
    editing?: EditingContext
): CategoryFormResult {
    const name = values.name.trim();
    if (!name) {
        return { ok: false, error: { title: "Campo obrigatório", message: "Informe o nome da categoria." } };
    }

    if (editing && values.type !== editing.category.type) {
        if (editing.isDefault) {
            return {
                ok: false,
                error: { title: "Ação não permitida", message: "Não é possível alterar o tipo de uma categoria padrão." },
            };
        }
        if (editing.recordsCount > 0) {
            return {
                ok: false,
                error: {
                    title: "Ação não permitida",
                    message: "Não é possível alterar o tipo de uma categoria que já possui registros.",
                },
            };
        }
    }

    return {
        ok: true,
        input: {
            name,
            icon: values.icon.trim() || DEFAULT_CATEGORY_ICON,
            color: values.color.trim() || fallbackColor,
            type: values.type,
        },
    };
}

export function describeDeletion(recordsCount: number, fallbackName: string): string {
    if (recordsCount === 0) return "Tem certeza que deseja excluir esta categoria?";
    const moved = recordsCount === 1 ? "1 registro será movido" : `${recordsCount} registros serão movidos`;
    return `${moved} para a categoria "${fallbackName}". Deseja continuar?`;
}
