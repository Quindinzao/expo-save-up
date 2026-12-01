import React, { useState } from "react";
import { View, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import Typography from "../../components/Typography";
import TextField from "../../components/TextField";
import { DEFAULT_USER_ID, usersRepository } from "../../database/repositories/usersRepositories";
import FormFooter from "../../components/FormFooter";
import type { AppNavigation, AppRoute } from "../../routes/types";

export default function OnboardingProfession() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"OnboardingProfession">>();
    const { name } = route.params;

    const [profession, setProfession] = useState("");

    function handleFinish() {
        if (!profession.trim()) {
            Alert.alert("Campo obrigatório", "Por favor, informe sua profissão para concluir.");
            return;
        }

        try {
            usersRepository.update({
                id: DEFAULT_USER_ID,
                name: name,
                profession: profession.trim()
            });

            navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
            });
        } catch (e) {
            Alert.alert("Erro", "Não foi possível salvar seus dados. Tente novamente.");
            console.error(e);
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1, justifyContent: 'center' }}
            >
                <View style={styles.content}>
                    <View style={styles.titleBox}>
                        <Typography variant="h1">Prazer, {name}!</Typography>
                        <Typography variant="h2">Qual a sua profissão?</Typography>
                    </View>

                    <TextField
                        label="Sua profissão"
                        placeholder="Ex: Desenvolvedor, Estudante"
                        value={profession}
                        onChangeText={setProfession}
                        autoFocus
                        returnKeyType="done"
                        onSubmitEditing={handleFinish}
                        style={styles.input}
                    />

                    <FormFooter
                        onPressButton={handleFinish}
                        textButton="Finalizar"
                    />
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
