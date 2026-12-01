import React, { useState, useEffect } from "react";
import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import TextField from "../../components/TextField";
import Header from "../../components/Header";
import Typography from "../../components/Typography";
import AccessButton from "../../components/AccessButton";
import { DEFAULT_USER_ID, usersRepository } from "../../database/repositories/usersRepositories";
import FormFooter from "../../components/FormFooter";
import FormBody from "../../components/FormBody";
import {
    exportBackupJson,
    exportRecordsCsv,
    SharingUnavailableError,
} from "../../services/exportData";
import type { AppNavigation } from "../../routes/types";

export default function Profile() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const [name, setName] = useState("");
    const [profession, setProfession] = useState("");
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        const user = usersRepository.getCurrent();
        if (user) {
            setName(user.name);
            setProfession(user.profession);
        }
    }, []);

    function handleSave() {
        const trimmedName = name.trim();
        const trimmedProfession = profession.trim();

        if (!trimmedName) {
            Alert.alert("Campo obrigatório", "Por favor, informe seu nome.");
            return;
        }

        if (!trimmedProfession) {
            Alert.alert("Campo obrigatório", "Por favor, informe sua profissão.");
            return;
        }

        try {
            usersRepository.update({
                id: DEFAULT_USER_ID,
                name: trimmedName,
                profession: trimmedProfession
            });
            Alert.alert("Sucesso", "Seus dados foram atualizados com sucesso.");
            navigation.goBack();
        } catch (e) {
            Alert.alert("Erro", "Não foi possível atualizar seus dados.");
            console.error(e);
        }
    }

    async function handleExport(exporter: () => Promise<void>) {
        if (isExporting) return;
        setIsExporting(true);
        try {
            await exporter();
        } catch (e) {
            if (e instanceof SharingUnavailableError) {
                Alert.alert("Indisponível", "O compartilhamento de arquivos não está disponível neste aparelho.");
            } else {
                Alert.alert("Erro", "Não foi possível exportar seus dados. Tente novamente.");
                console.error(e);
            }
        } finally {
            setIsExporting(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <Header title="Meu Perfil" onBack={() => navigation.goBack()} />

            <FormBody>
                <TextField
                    label="Nome"
                    placeholder="Seu nome"
                    value={name}
                    onChangeText={setName}
                />

                <TextField
                    label="Profissão"
                    placeholder="Sua profissão"
                    value={profession}
                    onChangeText={setProfession}
                />

                <View style={styles.dataSection}>
                    <Typography variant="h5">Seus dados</Typography>
                    <AccessButton
                        title="Exportar planilha (CSV)"
                        description="Abra no Excel ou no Google Planilhas"
                        icon="file-delimited-outline"
                        onPress={() => handleExport(exportRecordsCsv)}
                    />
                    <AccessButton
                        title="Exportar backup (JSON)"
                        description="Cópia completa dos seus dados"
                        icon="database-export-outline"
                        onPress={() => handleExport(exportBackupJson)}
                    />
                </View>
            </FormBody>

            <FormFooter
                onPressButton={handleSave}
                onPressCancel={() => navigation.goBack()}
                textButton="Salvar Alterações"
                textCancel="Cancelar"
            />
        </SafeAreaView>
    );
}
