import { useState } from "react";
import { Alert } from "react-native";
import {
    recordsRepository,
    RecurrenceScope,
    TransactionRecord,
} from "../data/recordsRepository";
import {
    applyRecordPrefill,
    initialRecordFormValues,
    RecordFormValues,
    RecordPrefill,
    validateRecordForm,
} from "../domain/recordForm";
import { useCategoriesByType } from "../../categories/hooks/useCategories";
import { todayISO } from "../../../shared/utils/date";

type PendingAction = "save" | "delete" | null;

interface Options {
    record?: TransactionRecord;
    occurrenceDate?: string;
    initialDate?: string;
    prefill?: RecordPrefill;
    onFinish: () => void;
}

export function useRecordForm({ record, occurrenceDate, initialDate, prefill, onFinish }: Options) {
    const targetDate = occurrenceDate ?? record?.date;
    const isRecurring = Boolean(record?.repeat);

    const [values, setValues] = useState<RecordFormValues>(() => {
        const initial = initialRecordFormValues(record, targetDate ?? initialDate ?? todayISO());
        return prefill ? applyRecordPrefill(initial, prefill) : initial;
    });
    const [pendingAction, setPendingAction] = useState<PendingAction>(null);

    const categories = useCategoriesByType(values.type);
    const categoryId = categories.some((category) => category.id === values.categoryId)
        ? values.categoryId
        : (categories[0]?.id ?? "");
    const formValues = { ...values, categoryId };

    function setField<K extends keyof RecordFormValues>(key: K, value: RecordFormValues[K]) {
        setValues((current) => ({ ...current, [key]: value }));
    }

    function validate() {
        const result = validateRecordForm(formValues);
        if (!result.ok) {
            Alert.alert(result.error.title, result.error.message);
            return null;
        }
        return result.input;
    }

    function runAndFinish(action: () => void, errorMessage: string) {
        setPendingAction(null);
        try {
            action();
            onFinish();
        } catch (e) {
            Alert.alert("Erro", errorMessage);
            console.error(e);
        }
    }

    function save(scope: RecurrenceScope) {
        const input = validate();
        if (!input) return;

        runAndFinish(() => {
            if (record && targetDate) {
                recordsRepository.updateWithScope(record, input, targetDate, scope);
            } else {
                recordsRepository.insert(input);
            }
        }, "Não foi possível salvar o registro. Tente novamente.");
    }

    function remove(scope: RecurrenceScope) {
        if (!record || !targetDate) return;

        runAndFinish(
            () => recordsRepository.deleteWithScope(record, targetDate, scope),
            "Não foi possível excluir o registro."
        );
    }

    function requestSave() {
        if (!validate()) return;

        if (isRecurring) {
            setPendingAction("save");
        } else {
            save("all");
        }
    }

    function requestDelete() {
        if (!record) return;

        if (isRecurring) {
            setPendingAction("delete");
            return;
        }

        Alert.alert(
            "Excluir Registro",
            "Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Excluir", style: "destructive", onPress: () => remove("all") },
            ]
        );
    }

    function chooseScope(scope: RecurrenceScope) {
        if (pendingAction === "delete") {
            remove(scope);
        } else {
            save(scope);
        }
    }

    return {
        values: formValues,
        setField,
        categoryOptions: categories.map((category) => ({ label: category.name, value: category.id })),
        isEditing: Boolean(record),
        pendingAction,
        requestSave,
        requestDelete,
        chooseScope,
        cancelScope: () => setPendingAction(null),
        applyPrefill: (data: RecordPrefill) => setValues((current) => applyRecordPrefill(current, data)),
    };
}
