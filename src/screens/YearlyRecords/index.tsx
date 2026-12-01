import { useState, useCallback } from "react";
import { FlatList, View } from "react-native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import AccessButton from "../../components/AccessButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { recordsRepository } from "../../database/repositories/recordsRepository";
import Header from "../../components/Header";
import Selector from "../../components/Selector";
import SummaryCard from "../../components/SummaryCard";
import { formatCents } from "../../utils/currency";
import { formatMonthName } from "../../utils/date";
import type { AppNavigation } from "../../routes/types";
import type { IconName } from "../../types/icon";

type MonthEntry = { month: number; income: number; outcome: number };

const ZODIAC_ICONS: IconName[] = [
    "zodiac-capricorn",
    "zodiac-aquarius",
    "zodiac-pisces",
    "zodiac-aries",
    "zodiac-taurus",
    "zodiac-gemini",
    "zodiac-cancer",
    "zodiac-leo",
    "zodiac-virgo",
    "zodiac-libra",
    "zodiac-scorpio",
    "zodiac-sagittarius",
];

export default function YearlyRecords() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [months, setMonths] = useState<MonthEntry[]>([]);
    const [yearTotals, setYearTotals] = useState({ income: 0, outcome: 0 });

    const loadData = useCallback(() => {
        const yearStr = selectedYear.toString();
        const results = recordsRepository.getYearlyTotalsGroupedByMonth(yearStr);

        let totalIncome = 0;
        let totalOutcome = 0;

        const allMonths: MonthEntry[] = Array.from({ length: 12 }, (_, i) => {
            const monthStr = `${yearStr}-${(i + 1).toString().padStart(2, '0')}`;
            const found = results.find(r => r.month === monthStr);
            const income = found ? found.income : 0;
            const outcome = found ? found.outcome : 0;
            totalIncome += income;
            totalOutcome += outcome;
            return { month: i, income, outcome };
        });

        setMonths(allMonths);
        setYearTotals({ income: totalIncome, outcome: totalOutcome });
    }, [selectedYear]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const changeYear = (offset: number) => {
        setSelectedYear(prev => prev + offset);
    };

    const yearBalance = yearTotals.income - yearTotals.outcome;

    return (
        <SafeAreaView style={styles.container}>
            <Header title="Registros do Ano" onBack={() => navigation.goBack()} />

            <View style={styles.header}>
                <View style={styles.selectors}>
                    <Selector
                        label={selectedYear.toString()}
                        onPrev={() => changeYear(-1)}
                        onNext={() => changeYear(1)}
                        prevLabel="Ano anterior"
                        nextLabel="Próximo ano"
                    />
                </View>

                <SummaryCard
                    label="Saldo no ano"
                    value={formatCents(yearBalance)}
                    style={styles.totalCard}
                />
            </View>

            <FlatList<MonthEntry>
                style={styles.list}
                contentContainerStyle={styles.listContent}
                data={months}
                keyExtractor={(item) => item.month.toString()}
                renderItem={({ item }) => (
                    <AccessButton
                        title={formatMonthName(item.month)}
                        icon={ZODIAC_ICONS[item.month]}
                        onPress={(item.income > 0 || item.outcome > 0) ? () => navigation.navigate("MonthlyRecords", { month: item.month, year: selectedYear }) : undefined}
                    >
                        {formatCents(item.income - item.outcome)}
                    </AccessButton>
                )}
            />
        </SafeAreaView>
    );
}
