import { ScrollView, TouchableOpacity, View } from "react-native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import Typography from "../../../../shared/components/Typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useExpensesChart } from "../../hooks/useExpensesChart";
import { useReceiptScanner } from "../../../scanner/hooks/useReceiptScanner";
import LoadingOverlay from "../../../../shared/components/LoadingOverlay";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import BarChart from "../../../../shared/components/BarChart";
import { todayISO } from "../../../../shared/utils/date";
import type { AppNavigation } from "../../../../routes/types";

export default function Home() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const currentYear = new Date().getFullYear();
    const chart = useExpensesChart(currentYear);
    const scanner = useReceiptScanner();

    async function handleScanReceipt() {
        const prefill = await scanner.scan();
        if (prefill) navigation.navigate("AddRecord", { date: todayISO(), prefill });
    }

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
                    data={chart.bars}
                    maxTotal={chart.maxTotal}
                    style={styles.chartSection}
                />

                <View style={styles.menuSection}>
                    <TouchableOpacity onPress={() => navigation.navigate("FinancialInsights")} style={styles.aiCard}>
                        <MaterialCommunityIcons name="lightbulb-on-outline" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                        <Typography variant="h4" style={styles.aiLabel}>Insights</Typography>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={handleScanReceipt}
                        style={styles.aiCard}
                        accessibilityRole="button"
                        accessibilityLabel="Ler cupom fiscal com a câmera"
                    >
                        <MaterialCommunityIcons name="camera-outline" size={32} color={theme.colors.primary} style={styles.menuIcon} />
                        <Typography variant="h4" style={styles.aiLabel}>Ler cupom fiscal</Typography>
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
            <LoadingOverlay visible={scanner.isScanning} message="Lendo documento..." />
        </SafeAreaView>
    );
}