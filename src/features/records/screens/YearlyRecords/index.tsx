import { FlatList, View } from "react-native";
import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import AccessButton from "../../../../shared/components/AccessButton";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useYearlyRecords } from "../../hooks/useYearlyRecords";
import Header from "../../../../shared/components/Header";
import Selector from "../../../../shared/components/Selector";
import SummaryCard from "../../../../shared/components/SummaryCard";
import { formatCents } from "../../../../shared/utils/currency";
import { formatMonthName } from "../../../../shared/utils/date";
import type { AppNavigation } from "../../../../routes/types";
import type { IconName } from "../../../../shared/types/icon";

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

    const yearly = useYearlyRecords();

    return (
        <SafeAreaView style={styles.container}>
            <Header title="Registros do Ano" onBack={() => navigation.goBack()} />

            <View style={styles.header}>
                <View style={styles.selectors}>
                    <Selector
                        label={String(yearly.year)}
                        onPrev={yearly.goToPreviousYear}
                        onNext={yearly.goToNextYear}
                        prevLabel="Ano anterior"
                        nextLabel="Próximo ano"
                    />
                </View>

                <SummaryCard
                    label="Saldo no ano"
                    value={formatCents(yearly.balance)}
                    style={styles.totalCard}
                />
            </View>

            <FlatList
                style={styles.list}
                contentContainerStyle={styles.listContent}
                data={yearly.months}
                keyExtractor={(item) => String(item.index)}
                renderItem={({ item }) => (
                    <AccessButton
                        title={formatMonthName(item.index)}
                        icon={ZODIAC_ICONS[item.index]}
                        onPress={item.hasRecords ? () => navigation.navigate("MonthlyRecords", { month: item.index, year: yearly.year }) : undefined}
                    >
                        {formatCents(item.income - item.outcome)}
                    </AccessButton>
                )}
            />
        </SafeAreaView>
    );
}
