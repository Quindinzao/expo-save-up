import React from "react";
import { View, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Typography from "../Typography";
import { useTheme } from "../../theme/useTheme";
import { createStyles } from "./styles";
import type { IconName } from "../../types/icon";

interface IconSelectorProps {
    label: string;
    value: string;
    onSelect: (name: string) => void;
}

const COMMON_ICONS: IconName[] = [
    "cart", "food", "home", "car", "gift", "heart", "star", "school",
    "airplane", "hammer", "camera", "cog", "bank", "cash", "credit-card",
    "account", "chart-pie", "lightbulb", "medical-bag", "phone",
    "television", "controller-classic", "tshirt-crew", "soccer", "bus",
    "train", "bike", "dog", "cat"
];

export default function IconSelector({ label, value, onSelect }: IconSelectorProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    return (
        <View style={styles.container}>
            <Typography variant="h5">{label}</Typography>
            <View style={styles.iconsContainer}>
                {COMMON_ICONS.map((iconName) => (
                    <TouchableOpacity
                        key={iconName}
                        style={[
                            styles.iconButton,
                            value === iconName && styles.selectedIconButton
                        ]}
                        onPress={() => onSelect(iconName)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel={`Ícone ${iconName}`}
                        accessibilityState={{ selected: value === iconName }}
                    >
                        <MaterialCommunityIcons
                            name={iconName}
                            size={24}
                            color={value === iconName ? theme.colors.primary : theme.colors.text}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}
