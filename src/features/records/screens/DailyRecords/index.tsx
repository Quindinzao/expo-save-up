import React from "react";
import { FlatList, View, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { createStyles } from "./styles";
import { useTheme } from "../../../../shared/theme/useTheme";
import Typography from "../../../../shared/components/Typography";
import type { RecordWithCategory } from "../../data/recordsRepository";
import { useDayRecords } from "../../hooks/useRecordQueries";
import { formatCents } from "../../../../shared/utils/currency";
import { formatDateLong } from "../../../../shared/utils/date";
import type { AppNavigation, AppRoute } from "../../../../routes/types";
import type { IconName } from "../../../../shared/types/icon";
import Header from "../../../../shared/components/Header";
import FormFooter from "../../../../shared/components/FormFooter";

export default function DailyRecords() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();
    const route = useRoute<AppRoute<"DailyRecords">>();
    const { date } = route.params;

    const records = useDayRecords(date);

    return (
        <SafeAreaView style={styles.container}>
            <Header
                title="Registros do Dia"
                onBack={() => navigation.goBack()}
                rightAction={{
                    icon: "plus",
                    onPress: () => navigation.navigate("AddRecord", { date }),
                    accessibilityLabel: "Adicionar registro",
                }}
            />
            <Typography variant="h2" style={[styles.title, { paddingHorizontal: 16, marginTop: 8 }]}>
                {formatDateLong(date)}
            </Typography>

            <FlatList<RecordWithCategory>
                style={styles.list}
                contentContainerStyle={records.length === 0 ? { flex: 1 } : styles.listContent}
                data={records}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.expenseItem}
                        onPress={() => navigation.navigate("AddRecord", { record: item, occurrenceDate: date })}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.iconContainer, { backgroundColor: item.category_color + '20' }]}>
                            <MaterialCommunityIcons
                                name={item.category_icon as IconName}
                                size={24}
                                color={item.category_color}
                            />
                        </View>
                        <View style={styles.content}>
                            <Typography variant="h4" style={styles.expenseName}>{item.name}</Typography>
                            <Typography variant="caption">{item.category_name}</Typography>
                        </View>
                        <Typography
                            variant="h4"
                            style={[
                                styles.amount,
                                { color: item.type === "incoming" ? theme.colors.success : theme.colors.text }
                            ]}
                        >
                            {item.type === "incoming" ? "+" : "-"} {formatCents(item.amount)}
                        </Typography>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Typography variant="body" style={styles.emptyText}>
                            Nenhum registro encontrado neste dia
                        </Typography>
                    </View>
                }
            />
            <FormFooter
                onPressButton={() => navigation.goBack()}
                textButton="Voltar"
            />
        </SafeAreaView>
    );
}
