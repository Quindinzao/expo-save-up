import { useCallback, useState } from "react";
import { SectionList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { createStyles } from "./styles";
import { useTheme } from "../../hooks/useTheme";
import Header from "../../components/Header";
import Typography from "../../components/Typography";
import AccessButton from "../../components/AccessButton";
import {
    categoriesRepository,
    CategoryWithUsage,
} from "../../database/repositories/categoryRepository";
import type { AppNavigation } from "../../routes/types";
import type { IconName } from "../../types/icon";

type Section = { title: string; data: CategoryWithUsage[] };

function describeUsage(count: number): string {
    if (count === 0) return "Nenhum registro";
    return count === 1 ? "1 registro" : `${count} registros`;
}

export default function Categories() {
    const { theme } = useTheme();
    const styles = createStyles(theme);
    const navigation = useNavigation<AppNavigation>();

    const [sections, setSections] = useState<Section[]>([]);

    useFocusEffect(
        useCallback(() => {
            const categories = categoriesRepository.getAllWithUsage();
            setSections(
                [
                    { title: "Saídas", data: categories.filter((c) => c.type === "outgoing") },
                    { title: "Entradas", data: categories.filter((c) => c.type === "incoming") },
                ].filter((section) => section.data.length > 0)
            );
        }, [])
    );

    return (
        <SafeAreaView style={styles.container}>
            <Header
                title="Categorias"
                onBack={() => navigation.goBack()}
                rightAction={{
                    icon: "plus",
                    onPress: () => navigation.navigate("AddCategory"),
                    accessibilityLabel: "Adicionar categoria",
                }}
            />

            <SectionList<CategoryWithUsage, Section>
                style={styles.list}
                contentContainerStyle={styles.listContent}
                sections={sections}
                keyExtractor={(item) => item.id}
                stickySectionHeadersEnabled={false}
                renderSectionHeader={({ section }) => (
                    <Typography variant="h3" style={styles.sectionTitle}>{section.title}</Typography>
                )}
                renderItem={({ item }) => (
                    <AccessButton
                        title={item.name}
                        description={describeUsage(item.records_count)}
                        icon={item.icon as IconName}
                        iconColor={item.color}
                        onPress={() => navigation.navigate("AddCategory", { category: item })}
                    />
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Typography variant="body" style={styles.emptyText}>
                            Nenhuma categoria cadastrada
                        </Typography>
                    </View>
                }
            />
        </SafeAreaView>
    );
}
