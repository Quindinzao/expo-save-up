import React from "react";
import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import TextField from "../../../../shared/components/TextField";
import Header from "../../../../shared/components/Header";
import Typography from "../../../../shared/components/Typography";
import AccessButton from "../../../../shared/components/AccessButton";
import FormFooter from "../../../../shared/components/FormFooter";
import FormBody from "../../../../shared/components/FormBody";
import { useProfileForm } from "../../hooks/useProfileForm";
import { useDataExport } from "../../../backup/hooks/useDataExport";
import type { AppNavigation } from "../../../../routes/types";

export default function Profile() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const profile = useProfileForm({
        onSaved: () => {
            Alert.alert("Sucesso", "Seus dados foram atualizados com sucesso.");
            navigation.goBack();
        },
    });
    const dataExport = useDataExport();

    return (
        <SafeAreaView style={styles.container}>
            <Header title="Meu Perfil" onBack={() => navigation.goBack()} />

            <FormBody>
                <TextField
                    label="Nome"
                    placeholder="Seu nome"
                    value={profile.values.name}
                    onChangeText={(text) => profile.setField("name", text)}
                />

                <TextField
                    label="Profissão"
                    placeholder="Sua profissão"
                    value={profile.values.profession}
                    onChangeText={(text) => profile.setField("profession", text)}
                />

                <View style={styles.dataSection}>
                    <Typography variant="h5">Seus dados</Typography>
                    <AccessButton
                        title="Exportar planilha (CSV)"
                        description="Abra no Excel ou no Google Planilhas"
                        icon="file-delimited-outline"
                        onPress={dataExport.exportCsv}
                    />
                    <AccessButton
                        title="Exportar backup (JSON)"
                        description="Cópia completa dos seus dados"
                        icon="database-export-outline"
                        onPress={dataExport.exportBackup}
                    />
                </View>
            </FormBody>

            <FormFooter
                onPressButton={profile.save}
                onPressCancel={() => navigation.goBack()}
                textButton="Salvar Alterações"
                textCancel="Cancelar"
            />
        </SafeAreaView>
    );
}
