import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import TextField from "../../../../shared/components/TextField";
import IconSelector from "../../../../shared/components/IconSelector";
import ColorSelector from "../../../../shared/components/ColorSelector";
import FormFooter from "../../../../shared/components/FormFooter";
import FormBody from "../../../../shared/components/FormBody";
import Header from "../../../../shared/components/Header";
import Dropdown, { DropdownOption } from "../../../../shared/components/Dropdown";
import type { CategoryType } from "../../data/categoriesRepository";
import { useCategoryForm } from "../../hooks/useCategoryForm";
import type { AppNavigation, AppRoute } from "../../../../routes/types";

const typeOptions: DropdownOption[] = [
    { label: "Saída (Despesa)", value: "outgoing" },
    { label: "Entrada (Receita)", value: "incoming" },
];

export default function AddCategory() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"AddCategory">>();

    const form = useCategoryForm({
        category: route.params?.category,
        fallbackColor: theme.colors.primary,
        onFinish: navigation.goBack,
    });
    const { values, setField } = form;

    return (
        <SafeAreaView style={styles.container}>

            <Header
                title={form.isEditing ? "Editar Categoria" : "Nova Categoria"}
                onBack={navigation.goBack}
                rightAction={form.canDelete ? {
                    icon: "trash-can-outline",
                    onPress: form.requestDelete,
                    accessibilityLabel: "Excluir categoria",
                } : undefined}
            />

            <FormBody>
                <Dropdown
                    label="Tipo de Categoria"
                    options={typeOptions}
                    value={values.type}
                    onChange={(opt) => setField("type", opt.value as CategoryType)}
                />

                <TextField
                    label="Nome da Categoria"
                    placeholder="Ex: Alimentação"
                    value={values.name}
                    onChangeText={(text) => setField("name", text)}
                    returnKeyType="next"
                />

                <IconSelector
                    label="Ícone"
                    value={values.icon}
                    onSelect={(icon) => setField("icon", icon)}
                />

                <ColorSelector
                    label="Cor"
                    value={values.color}
                    onSelect={(color) => setField("color", color)}
                />
            </FormBody>

            <FormFooter
                textButton={form.isEditing ? "Salvar Alterações" : "Salvar Categoria"}
                textCancel="Cancelar"
                onPressButton={form.save}
                onPressCancel={navigation.goBack}
            />
        </SafeAreaView>
    );
}
