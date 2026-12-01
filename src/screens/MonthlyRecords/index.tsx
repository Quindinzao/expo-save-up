import { useState, useCallback } from "react";
import { FlatList, View } from "react-native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import AccessButton from "../../components/AccessButton";
import Typography from "../../components/Typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { DayTotals, recordsRepository } from "../../database/repositories/recordsRepository";
import { formatCents } from "../../utils/currency";
import { parseISODate, todayISO, toMonthKey } from "../../utils/date";
import Header from "../../components/Header";
import Selector from "../../components/Selector";
import SummaryCard from "../../components/SummaryCard";

function formatDay(dateStr: string): string {
    return parseISODate(dateStr).toLocaleDateString("pt-BR", {
        day: "2-digit",
    });
}

export default function MonthlyRecords() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<NativeStackNavigationProp<any>>();
    const route = useRoute<RouteProp<{ params: { month?: number; year?: number } }>>();

    const initialDate = route.params?.year && route.params?.month !== undefined 
        ? new Date(route.params.year, route.params.month) 
        : new Date();

    const [selectedDate, setSelectedDate] = useState(initialDate);
    const [days, setDays] = useState<DayTotals[]>([]);
    const [monthTotals, setMonthTotals] = useState({ income: 0, outcome: 0 });

    const loadData = useCallback(() => {
        const summary = recordsRepository.getMonthSummary(toMonthKey(selectedDate));

        setDays(summary.days);
        setMonthTotals({ income: summary.income, outcome: summary.outcome });
    }, [selectedDate]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const changeMonth = (offset: number) => {
        setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + offset, 1));
    };

    const monthLabel = selectedDate.toLocaleString("pt-BR", { month: "long" });
    const yearLabel = selectedDate.getFullYear().toString();

    const balance = monthTotals.income - monthTotals.outcome;

    const handleAddRecord = () => {
        const selectedMonth = toMonthKey(selectedDate);
        const today = todayISO();
        const targetDate = today.startsWith(selectedMonth) ? today : `${selectedMonth}-01`;
        navigation.navigate("AddRecord", { date: targetDate });
    };

    return (
        <SafeAreaView style={styles.container}>
            <Header 
                title="Registros do Mês" 
                onBack={() => navigation.goBack()} 
                rightAction={{
                    icon: "plus",
                    onPress: handleAddRecord
                }}
            />

            <View style={styles.header}>
                <View style={styles.selectors}>
                    <Selector
                        label={`${monthLabel} ${yearLabel}`}
                        onPrev={() => changeMonth(-1)}
                        onNext={() => changeMonth(1)}
                    />
                </View>

                <SummaryCard
                    label="Saldo no mês"
                    value={formatCents(balance)}
                    style={styles.totalCard}
                />
            </View>

            <FlatList<DayTotals>
                style={styles.list}
                contentContainerStyle={days.length === 0 ? { flex: 1 } : styles.listContent}
                data={days}
                keyExtractor={(item) => item.date}
                renderItem={({ item }) => (
                    <AccessButton
                        day={formatDay(item.date)}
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
