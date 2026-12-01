import { FlatList, View } from "react-native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import AccessButton from "../../../../shared/components/AccessButton";
import Typography from "../../../../shared/components/Typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { DayTotals } from "../../data/recordsRepository";
import { useMonthlyRecords } from "../../hooks/useMonthlyRecords";
import { formatCents } from "../../../../shared/utils/currency";
import { formatDayOfMonth } from "../../../../shared/utils/date";
import type { AppNavigation, AppRoute } from "../../../../routes/types";
import Header from "../../../../shared/components/Header";
import Selector from "../../../../shared/components/Selector";
import SummaryCard from "../../../../shared/components/SummaryCard";

export default function MonthlyRecords() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"MonthlyRecords">>();

    const month = useMonthlyRecords(route.params);

    return (
        <SafeAreaView style={styles.container}>
            <Header 
                title="Registros do Mês" 
                onBack={() => navigation.goBack()} 
                rightAction={{
                    icon: "plus",
                    onPress: () => navigation.navigate("AddRecord", { date: month.newRecordDate }),
                    accessibilityLabel: "Adicionar registro",
                }}
            />

            <View style={styles.header}>
                <View style={styles.selectors}>
                    <Selector
                        label={month.label}
                        onPrev={month.goToPreviousMonth}
                        onNext={month.goToNextMonth}
                        prevLabel="Mês anterior"
                        nextLabel="Próximo mês"
                    />
                </View>

                <SummaryCard
                    label="Saldo no mês"
                    value={formatCents(month.balance)}
                    style={styles.totalCard}
                />
            </View>

            <FlatList<DayTotals>
                style={styles.list}
                contentContainerStyle={month.days.length === 0 ? { flex: 1 } : styles.listContent}
                data={month.days}
                keyExtractor={(item) => item.date}
                renderItem={({ item }) => (
                    <AccessButton
                        day={formatDayOfMonth(item.date)}
                        onPress={() => navigation.navigate("DailyRecords", { date: item.date })}
                    >
                        {formatCents(item.totalIncome - item.totalOutcome)}
                    </AccessButton>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Typography variant="body" style={styles.emptyText}>
                            Nenhum registro este mês
                        </Typography>
                    </View>
                }
            />
        </SafeAreaView>
    );
}
