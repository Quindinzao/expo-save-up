import React, { useState, useEffect } from "react";
import { Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import TextField from "../../components/TextField";
import Dropdown, { DropdownOption } from "../../components/Dropdown";
import {
    recordsRepository,
    RecordInput,
    RecurrenceScope,
    TransactionRecord,
} from "../../database/repositories/recordsRepository";
import { categoriesRepository } from "../../database/repositories/categoryRepository";
import { RepeatType } from "../../database/recurrence";
import FormBody from "../../components/FormBody";
import FormFooter from "../../components/FormFooter";
import Header from "../../components/Header";
import DateField from "../../components/DateField";
import ChoiceModal from "../../components/ChoiceModal";
import { parseCurrencyInput } from "../../utils/currency";
import { todayISO } from "../../utils/date";

type AddRecordParams = {
    date?: string;
    record?: TransactionRecord;
    occurrenceDate?: string;
};

type PendingAction = "save" | "delete" | null;

const typeOptions: DropdownOption[] = [
    { label: "Saída (Despesa)", value: "outgoing" },
    { label: "Entrada (Receita)", value: "incoming" },
];

const repeatOptions: DropdownOption[] = [
    { label: "Não se repete", value: "none" },
    { label: "Diariamente", value: "daily" },
    { label: "Mensalmente", value: "monthly" },
    { label: "Anualmente", value: "yearly" },
];

export default function AddRecord() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation();
    const route = useRoute<RouteProp<{ params: AddRecordParams }>>();
    const editingRecord = route.params?.record;
    const occurrenceDate = route.params?.occurrenceDate ?? editingRecord?.date;
    const isRecurring = Boolean(editingRecord?.repeat);

    const [type, setType] = useState<"incoming" | "outgoing">(editingRecord?.type || "outgoing");
    const [name, setName] = useState(editingRecord?.name || "");
    const [amountText, setAmountText] = useState(editingRecord ? String(editingRecord.amount) : "");
    const [categoryId, setCategoryId] = useState(editingRecord?.category_id || "");
    const [categoryOptions, setCategoryOptions] = useState<DropdownOption[]>([]);
    const [date, setDate] = useState(occurrenceDate || route.params?.date || todayISO());
    const [repeat, setRepeat] = useState<RepeatType | null>(editingRecord?.repeat || null);
    const [repeatUntil, setRepeatUntil] = useState<string | null>(editingRecord?.repeat_until || null);
    const [pendingAction, setPendingAction] = useState<PendingAction>(null);

    useEffect(() => {
        const cats = categoriesRepository.getByType(type);
        setCategoryOptions(cats.map((c) => ({ label: c.name, value: c.id })));
        setCategoryId((current) =>
            cats.some((c) => c.id === current) ? current : (cats[0]?.id ?? "")
        );
    }, [type]);

    function buildInput(): RecordInput | null {
        const trimmedName = name.trim();
        if (!trimmedName) {
            Alert.alert("Campo obrigatório", "Informe o nome do registro.");
            return null;
        }

        if (!categoryId) {
            Alert.alert("Campo obrigatório", "Selecione uma categoria.");
            return null;
        }

        const amount = parseCurrencyInput(amountText);
        if (amount <= 0) {
            Alert.alert("Valor inválido", "Informe um valor maior que zero.");
            return null;
        }

        if (repeat && repeatUntil && repeatUntil < date) {
            Alert.alert("Data inválida", "A data final da repetição deve ser igual ou posterior à data do registro.");
            return null;
        }

        return {
            category_id: categoryId,
            name: trimmedName,
            description: editingRecord?.description ?? "",
            amount,
            type,
            date,
            repeat,
            repeat_until: repeat ? repeatUntil : null,
        };
    }

    function runAndClose(action: () => void, errorMessage: string) {
        setPendingAction(null);
        try {
            action();
            navigation.goBack();
        } catch (e) {
            Alert.alert("Erro", errorMessage);
            console.error(e);
        }
    }

    function saveRecord(scope: RecurrenceScope) {
        const input = buildInput();
        if (!input) return;

        runAndClose(() => {
            if (editingRecord && occurrenceDate) {
                recordsRepository.updateWithScope(editingRecord, input, occurrenceDate, scope);
            } else {
                recordsRepository.insert(input);
            }
        }, "Não foi possível salvar o registro. Tente novamente.");
    }

    function deleteRecord(scope: RecurrenceScope) {
        if (!editingRecord || !occurrenceDate) return;

        runAndClose(
            () => recordsRepository.deleteWithScope(editingRecord, occurrenceDate, scope),
            "Não foi possível excluir o registro."
        );
    }

    function handleSaveRecord() {
        if (!buildInput()) return;

        if (isRecurring) {
            setPendingAction("save");
        } else {
            saveRecord("all");
        }
    }

    function handleDeleteRecord() {
        if (!editingRecord) return;

        if (isRecurring) {
            setPendingAction("delete");
            return;
        }

        Alert.alert(
            "Excluir Registro",
            "Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Excluir", style: "destructive", onPress: () => deleteRecord("all") },
            ]
        );
    }

    function handleScopeChoice(scope: RecurrenceScope) {
        if (pendingAction === "delete") {
            deleteRecord(scope);
        } else {
            saveRecord(scope);
        }
    }

    const isDeleting = pendingAction === "delete";

    return (
        <SafeAreaView style={styles.container}>

            <Header
                title={editingRecord ? "Editar Registro" : "Novo Registro"}
                onBack={navigation.goBack}
                rightAction={editingRecord ? {
                    icon: "trash-can-outline",
                    onPress: handleDeleteRecord
                } : undefined}
            />

            <FormBody>
                <Dropdown
                    label="Tipo de Registro"
                    options={typeOptions}
                    value={type}
                    onChange={(opt) => setType(opt.value as "incoming" | "outgoing")}
                />

                <TextField
                    label="Nome"
                    placeholder={type === "outgoing" ? "Ex: Aluguel" : "Ex: Salário"}
                    value={name}
                    onChangeText={setName}
                    returnKeyType="next"
                />

                <TextField
                    label="Valor (R$)"
                    placeholder="0,00"
                    keyboardType="number-pad"
                    mask="currency"
                    value={amountText}
                    onChangeText={setAmountText}
                    returnKeyType="done"
                />

                <Dropdown
                    label="Categoria"
                    options={categoryOptions}
                    value={categoryId}
                    placeholder="Selecione uma categoria..."
                    onChange={(opt) => setCategoryId(opt.value)}
                />

                <DateField
                    label="Data do Registro"
                    value={date}
                    onChange={setDate}
                />

                <Dropdown
                    label="Repetição"
                    options={repeatOptions}
                    value={repeat || "none"}
                    onChange={(opt) => setRepeat(opt.value === "none" ? null : (opt.value as RepeatType))}
                />

                {repeat && (
                    <DateField
                        label="Repetir até"
                        placeholder="Sem data de término"
                        value={repeatUntil}
                        onChange={setRepeatUntil}
                        onClear={() => setRepeatUntil(null)}
                    />
                )}
            </FormBody>

            <FormFooter
                textButton={editingRecord ? "Salvar Alterações" : "Salvar Registro"}
                textCancel="Cancelar"
                onPressButton={handleSaveRecord}
                onPressCancel={() => navigation.goBack()}
            />

            <ChoiceModal
                visible={pendingAction !== null}
                title={isDeleting ? "Excluir registro recorrente" : "Editar registro recorrente"}
                message={
                    isDeleting
                        ? "Este registro se repete. Quais ocorrências você deseja excluir?"
                        : "Este registro se repete. A quais ocorrências as alterações devem ser aplicadas?"
                }
                options={[
                    { label: "Apenas esta ocorrência", onPress: () => handleScopeChoice("single"), destructive: isDeleting },
                    { label: "Esta e as próximas", onPress: () => handleScopeChoice("following"), destructive: isDeleting },
                    { label: "Todas as ocorrências", onPress: () => handleScopeChoice("all"), destructive: isDeleting },
                ]}
                onCancel={() => setPendingAction(null)}
            />
        </SafeAreaView>
    );
}
