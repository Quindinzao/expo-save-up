import React from "react";
import { View, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import Typography from "../../../../shared/components/Typography";
import TextField from "../../../../shared/components/TextField";
import { useProfileForm } from "../../hooks/useProfileForm";
import FormFooter from "../../../../shared/components/FormFooter";
import type { AppNavigation, AppRoute } from "../../../../routes/types";

export default function OnboardingProfession() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"OnboardingProfession">>();
    const { name } = route.params;

    const profile = useProfileForm({
        initialName: name,
        onSaved: () => navigation.reset({ index: 0, routes: [{ name: "Home" }] }),
    });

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
                        value={profile.values.profession}
                        onChangeText={(text) => profile.setField("profession", text)}
                        autoFocus
                        returnKeyType="done"
                        onSubmitEditing={profile.save}
                        style={styles.input}
                    />

                    <FormFooter
                        onPressButton={profile.save}
                        textButton="Finalizar"
                    />
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
