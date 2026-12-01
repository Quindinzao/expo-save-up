import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import TextField from "../../../../shared/components/TextField";
import Dropdown, { DropdownOption } from "../../../../shared/components/Dropdown";
import FormBody from "../../../../shared/components/FormBody";
import FormFooter from "../../../../shared/components/FormFooter";
import Header from "../../../../shared/components/Header";
import DateField from "../../../../shared/components/DateField";
import ChoiceModal from "../../../../shared/components/ChoiceModal";
import LoadingOverlay from "../../../../shared/components/LoadingOverlay";
import { useReceiptScanner } from "../../../scanner/hooks/useReceiptScanner";
import type { AppNavigation, AppRoute } from "../../../../routes/types";
import type { RepeatType } from "../../domain/recurrence";
import type { RecordType } from "../../domain/recordForm";
import { useRecordForm } from "../../hooks/useRecordForm";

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
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"AddRecord">>();

    const form = useRecordForm({
        record: route.params?.record,
        occurrenceDate: route.params?.occurrenceDate,
        initialDate: route.params?.date,
        prefill: route.params?.prefill,
        onFinish: navigation.goBack,
    });
    const scanner = useReceiptScanner();
    const { values, setField } = form;
    const isDeleting = form.pendingAction === "delete";

    return (
        <SafeAreaView style={styles.container}>

            <Header
                title={form.isEditing ? "Editar Registro" : "Novo Registro"}
                onBack={navigation.goBack}
                rightAction={form.isEditing ? {
                    icon: "trash-can-outline",
                    onPress: form.requestDelete,
                    accessibilityLabel: "Excluir registro",
                } : {
                    icon: "camera-outline",
                    onPress: async () => {
                        const prefill = await scanner.scan();
                        if (prefill) form.applyPrefill(prefill);
                    },
                    accessibilityLabel: "Ler cupom fiscal com a câmera",
                }}
            />

            <FormBody>
                <Dropdown
                    label="Tipo de Registro"
                    options={typeOptions}
                    value={values.type}
                    onChange={(opt) => setField("type", opt.value as RecordType)}
                />

                <TextField
                    label="Nome"
                    placeholder={values.type === "outgoing" ? "Ex: Aluguel" : "Ex: Salário"}
                    value={values.name}
                    onChangeText={(text) => setField("name", text)}
                    returnKeyType="next"
                />

                <TextField
                    label="Valor (R$)"
                    placeholder="0,00"
                    keyboardType="number-pad"
                    mask="currency"
                    value={values.amountText}
                    onChangeText={(text) => setField("amountText", text)}
                    returnKeyType="done"
                />

                <Dropdown
                    label="Categoria"
                    options={form.categoryOptions}
                    value={values.categoryId}
                    placeholder="Selecione uma categoria..."
                    onChange={(opt) => setField("categoryId", opt.value)}
                />

                <DateField
                    label="Data do Registro"
                    value={values.date}
                    onChange={(date) => setField("date", date)}
                />

                <Dropdown
                    label="Repetição"
                    options={repeatOptions}
                    value={values.repeat ?? "none"}
                    onChange={(opt) => setField("repeat", opt.value === "none" ? null : (opt.value as RepeatType))}
                />

                {values.repeat && (
                    <DateField
                        label="Repetir até"
                        placeholder="Sem data de término"
                        value={values.repeatUntil}
                        onChange={(date) => setField("repeatUntil", date)}
                        onClear={() => setField("repeatUntil", null)}
                    />
                )}
            </FormBody>

            <FormFooter
                textButton={form.isEditing ? "Salvar Alterações" : "Salvar Registro"}
                textCancel="Cancelar"
                onPressButton={form.requestSave}
                onPressCancel={navigation.goBack}
            />

            <ChoiceModal
                visible={form.pendingAction !== null}
                title={isDeleting ? "Excluir registro recorrente" : "Editar registro recorrente"}
                message={
                    isDeleting
                        ? "Este registro se repete. Quais ocorrências você deseja excluir?"
                        : "Este registro se repete. A quais ocorrências as alterações devem ser aplicadas?"
                }
                options={[
                    { label: "Apenas esta ocorrência", onPress: () => form.chooseScope("single"), destructive: isDeleting },
                    { label: "Esta e as próximas", onPress: () => form.chooseScope("following"), destructive: isDeleting },
                    { label: "Todas as ocorrências", onPress: () => form.chooseScope("all"), destructive: isDeleting },
                ]}
                onCancel={form.cancelScope}
            />

            <LoadingOverlay visible={scanner.isScanning} message="Lendo documento..." />
        </SafeAreaView>
    );
}
