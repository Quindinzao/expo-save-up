import { useCallback, useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import Typography from "../../components/Typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { recordsRepository } from "../../database/repositories/recordsRepository";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BarChart from "../../components/BarChart";
import { formatMonthName, todayISO } from "../../utils/date";
import type { AppNavigation } from "../../routes/types";

type MonthData = { month: string; income: number; outcome: number; label: string };

export default function Home() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const [yearlyData, setYearlyData] = useState<MonthData[]>([]);
    const [maxTotal, setMaxTotal] = useState(1);
    const currentYear = new Date().getFullYear();

    useFocusEffect(
        useCallback(() => {
            const data = recordsRepository
                .getYearlyTotalsGroupedByMonth(currentYear.toString())
                .map((month, index) => ({ ...month, label: formatMonthName(index, "short") }));

            setYearlyData(data);
            setMaxTotal(Math.max(...data.map((d) => d.outcome), 1));
        }, [currentYear])
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View style={{ flex: 1 }}>
                        <Typography variant="body" style={styles.greeting}>Olá, bem-vindo ao</Typography>
                        <Typography variant="h1" style={styles.title}>
                            Save Up
                        </Typography>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.navigate("Profile")}
                        accessibilityRole="button"
                        accessibilityLabel="Meu perfil"
                    >
                        <MaterialCommunityIcons name="account-circle-outline" size={36} color={theme.colors.text} />
                    </TouchableOpacity>
                </View>

                <BarChart
                    title={`Despesas de ${currentYear}`}
                    data={yearlyData.map(d => ({ label: d.label, value: d.outcome }))}
                    maxTotal={maxTotal}
                    style={styles.chartSection}
                />

                <View style={styles.menuSection}>
                    <TouchableOpacity onPress={() => navigation.navigate("FinancialInsights")} style={styles.aiCard}>
                        <MaterialCommunityIcons name="lightbulb-on-outline" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                        <Typography variant="h4" style={styles.aiLabel}>Insights</Typography>
                    </TouchableOpacity>
                    <View style={styles.menuGrid}>
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => navigation.navigate("MonthlyRecords")}
                        >
                            <MaterialCommunityIcons name="calendar-month" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                            <Typography variant="h4" style={styles.menuLabel}>Registros do Mês</Typography>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => navigation.navigate("YearlyRecords")}
                        >
                            <MaterialCommunityIcons name="calendar-range" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                            <Typography variant="h4" style={styles.menuLabel}>Registros do Ano</Typography>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => navigation.navigate("AddRecord", { date: todayISO() })}
                        >
                            <MaterialCommunityIcons name="cash-plus" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                            <Typography variant="h4" style={styles.menuLabel}>Novo Registro</Typography>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => navigation.navigate("Categories")}
                        >
                            <MaterialCommunityIcons name="tag-multiple" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                            <Typography variant="h4" style={styles.menuLabel}>Categorias</Typography>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}