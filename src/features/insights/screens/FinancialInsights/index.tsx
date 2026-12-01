import React from "react";
import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import Typography from "../../../../shared/components/Typography";
import Header from "../../../../shared/components/Header";
import { useInsights } from "../../hooks/useInsights";
import { formatCents } from "../../../../shared/utils/currency";
import type { AppNavigation } from "../../../../routes/types";
import type { IconName } from "../../../../shared/types/icon";

export default function FinancialInsights() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const insights = useInsights();
    const topCategories = insights.topCategories.slice(0, 3);
    const totalOutcome = insights.totalOutcome;

    return (
        <SafeAreaView style={styles.container}>
            <Header title="Insights" onBack={() => navigation.goBack()} />

            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
                <View style={styles.aiCard}>
                    <View style={styles.aiIcon}>
                        <MaterialCommunityIcons name="lightbulb-on-outline" size={28} color={theme.colors.fixedText} />
                    </View>
                    <View style={styles.aiContent}>
                        <Typography variant="h4" style={styles.aiTitle}>Resumo do mês</Typography>
                        <Typography variant="body">
                            {insights.averageOutcome !== null
                                ? `Gastos deste mês: ${formatCents(totalOutcome)}. Sua média dos meses anteriores: ${formatCents(insights.averageOutcome)}.`
                                : `Gastos deste mês: ${formatCents(totalOutcome)}.`}
                        </Typography>
                    </View>
                </View>

                <View>
                    <Typography variant="h3" style={styles.sectionTitle}>Maiores Gastos</Typography>
                    {topCategories.map((category) => (
                        <View key={category.id} style={styles.categoryCard}>
                            <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
                                <MaterialCommunityIcons name={category.icon as IconName} size={24} color={category.color} />
                            </View>
                            <View style={styles.categoryInfo}>
                                <Typography variant="h4">{category.name}</Typography>
                                <Typography variant="caption">{Math.round((category.amount / totalOutcome) * 100)}% do total</Typography>
                            </View>
                            <Typography variant="h4" style={styles.categoryAmount}>{formatCents(category.amount)}</Typography>
                        </View>
                    ))}
                    {topCategories.length === 0 && (
                        <Typography variant="body" style={styles.emptyText}>
                            Nenhum gasto registrado este mês.
                        </Typography>
                    )}
                </View>

                <View>
                    <Typography variant="h3" style={styles.sectionTitle}>Observações</Typography>
                    {insights.suggestions.map((suggestion) => (
                        <View key={suggestion} style={styles.suggestionCard}>
                            <Typography variant="body">{suggestion}</Typography>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
