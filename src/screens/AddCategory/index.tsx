import React, { useState } from "react";
import { Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import {
    categoriesRepository,
    CategoryType,
    DEFAULT_CATEGORY_IDS,
    isDefaultCategory,
} from "../../database/repositories/categoryRepository";
import TextField from "../../components/TextField";
import IconSelector from "../../components/IconSelector";
import ColorSelector from "../../components/ColorSelector";
import FormFooter from "../../components/FormFooter";
import FormBody from "../../components/FormBody";
import Header from "../../components/Header";
import Dropdown, { DropdownOption } from "../../components/Dropdown";
import type { AppNavigation, AppRoute } from "../../routes/types";

const typeOptions: DropdownOption[] = [
    { label: "Saída (Despesa)", value: "outgoing" },
    { label: "Entrada (Receita)", value: "incoming" },
];

export default function AddCategory() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"AddCategory">>();
    const editingCategory = route.params?.category;
    const isDefault = editingCategory ? isDefaultCategory(editingCategory.id) : false;

    const [type, setType] = useState<CategoryType>(editingCategory?.type ?? "outgoing");
    const [name, setName] = useState(editingCategory?.name ?? "");
    const [icon, setIcon] = useState(editingCategory?.icon ?? "");
    const [color, setColor] = useState(editingCategory?.color ?? "");

    function handleSave() {
        const trimmedName = name.trim();
        if (!trimmedName) {
            Alert.alert("Campo obrigatório", "Informe o nome da categoria.");
            return;
        }

        const input = {
            name: trimmedName,
            icon: icon.trim() || "tag",
            color: color.trim() || theme.colors.primary,
            type,
        };

        if (editingCategory && type !== editingCategory.type) {
            if (isDefault) {
                Alert.alert("Ação não permitida", "Não é possível alterar o tipo de uma categoria padrão.");
                return;
            }
            if (categoriesRepository.countRecords(editingCategory.id) > 0) {
                Alert.alert(
                    "Ação não permitida",
                    "Não é possível alterar o tipo de uma categoria que já possui registros."
                );
                return;
            }
        }

        try {
            if (editingCategory) {
                categoriesRepository.update({ ...input, id: editingCategory.id });
            } else {
                categoriesRepository.insert(input);
            }
            navigation.goBack();
        } catch (e) {
            Alert.alert("Erro", "Não foi possível salvar a categoria. Tente novamente.");
            console.error(e);
        }
    }

    function handleDelete() {
        if (!editingCategory || isDefault) return;

        const recordsCount = categoriesRepository.countRecords(editingCategory.id);
        const fallback = categoriesRepository.getById(DEFAULT_CATEGORY_IDS[editingCategory.type]);
        const message = recordsCount > 0
            ? `${recordsCount === 1 ? "1 registro será movido" : `${recordsCount} registros serão movidos`} para a categoria "${fallback?.name ?? "padrão"}". Deseja continuar?`
            : "Tem certeza que deseja excluir esta categoria?";

        Alert.alert("Excluir Categoria", message, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Excluir",
                style: "destructive",
                onPress: () => {
                    try {
                        categoriesRepository.deleteAndReassign(editingCategory);
                        navigation.goBack();
                    } catch (e) {
                        Alert.alert("Erro", "Não foi possível excluir a categoria.");
                        console.error(e);
                    }
                },
            },
        ]);
    }

    return (
        <SafeAreaView style={styles.container}>

            <Header
                title={editingCategory ? "Editar Categoria" : "Nova Categoria"}
                onBack={navigation.goBack}
                rightAction={editingCategory && !isDefault ? {
                    icon: "trash-can-outline",
                    onPress: handleDelete,
                    accessibilityLabel: "Excluir categoria",
                } : undefined}
            />

            <FormBody>
                <Dropdown
                    label="Tipo de Categoria"
                    options={typeOptions}
                    value={type}
                    onChange={(opt) => setType(opt.value as CategoryType)}
                />

                <TextField
                    label="Nome da Categoria"
                    placeholder="Ex: Alimentação"
                    value={name}
                    onChangeText={setName}
                    returnKeyType="next"
                />

                <IconSelector
                    label="Ícone"
                    value={icon}
                    onSelect={setIcon}
                />

                <ColorSelector
                    label="Cor"
                    value={color}
                    onSelect={setColor}
                />
            </FormBody>

            <FormFooter
                textButton={editingCategory ? "Salvar Alterações" : "Salvar Categoria"}
                textCancel="Cancelar"
                onPressButton={handleSave}
                onPressCancel={() => navigation.goBack()}
            />
        </SafeAreaView>
    );
}
