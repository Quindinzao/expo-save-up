import { useState } from "react";
import { Alert } from "react-native";
import {
    categoriesRepository,
    Category,
    DEFAULT_CATEGORY_IDS,
    isDefaultCategory,
} from "../data/categoriesRepository";
import {
    CategoryFormValues,
    describeDeletion,
    initialCategoryFormValues,
    validateCategoryForm,
} from "../domain/categoryForm";

interface Options {
    category?: Category;
    fallbackColor: string;
    onFinish: () => void;
}

export function useCategoryForm({ category, fallbackColor, onFinish }: Options) {
    const [values, setValues] = useState<CategoryFormValues>(() => initialCategoryFormValues(category));
    const isDefault = category ? isDefaultCategory(category.id) : false;

    function setField<K extends keyof CategoryFormValues>(key: K, value: CategoryFormValues[K]) {
        setValues((current) => ({ ...current, [key]: value }));
    }

    function save() {
        const result = validateCategoryForm(
            values,
            fallbackColor,
            category && {
                category,
                isDefault,
                recordsCount: categoriesRepository.countRecords(category.id),
            }
        );

        if (!result.ok) {
            Alert.alert(result.error.title, result.error.message);
            return;
        }

        try {
            if (category) {
                categoriesRepository.update({ ...result.input, id: category.id });
            } else {
                categoriesRepository.insert(result.input);
            }
            onFinish();
        } catch (e) {
            Alert.alert("Erro", "Não foi possível salvar a categoria. Tente novamente.");
            console.error(e);
        }
    }

    function requestDelete() {
        if (!category || isDefault) return;

        const fallback = categoriesRepository.getById(DEFAULT_CATEGORY_IDS[category.type]);
        const message = describeDeletion(categoriesRepository.countRecords(category.id), fallback?.name ?? "padrão");

        Alert.alert("Excluir Categoria", message, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Excluir",
                style: "destructive",
                onPress: () => {
                    try {
                        categoriesRepository.deleteAndReassign(category);
                        onFinish();
                    } catch (e) {
                        Alert.alert("Erro", "Não foi possível excluir a categoria.");
                        console.error(e);
                    }
                },
            },
        ]);
    }

    return {
        values,
        setField,
        isEditing: Boolean(category),
        canDelete: Boolean(category) && !isDefault,
        save,
        requestDelete,
    };
}
