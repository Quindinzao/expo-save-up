import React from "react";
import { TouchableOpacity, StyleProp, View, ViewStyle } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { IconName } from "../../types/icon";

import Typography from "../Typography";
import { useTheme } from "../../hooks/useTheme";

import { createStyles } from "./styles";

interface AccessButtonProps {
    title?: string;
    children?: string;
    description?: string | null;
    day?: string;
    icon?: IconName;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
    variant?: "default" | "error";
    iconColor?: string;
}

export default function AccessButton({
    title,
    children,
    description,
    day,
    icon,
    onPress,
    style,
    iconColor,
    variant = "default",
}: AccessButtonProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme, variant, iconColor);

    const displayTitle = title || children;

    return (
        <View style={styles.wrapper}>
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onPress}
                disabled={!onPress}
                accessibilityRole={onPress ? "button" : undefined}
                accessibilityLabel={[displayTitle, description].filter(Boolean).join(", ")}
                style={[styles.container, style]}
            >
                {(icon || day) && (
                    <View style={styles.iconContainer}>
                        {icon && <MaterialCommunityIcons
                            name={icon}
                            size={theme.spacing.s32}
                            color={variant === "error" ? theme.colors.error : iconColor || theme.colors.primary}
                        />}
                        {day && <Typography variant="h3" style={styles.dayText}>{day}</Typography>}
                    </View>
                )}
                <View style={styles.content}>
                    <Typography variant="h4" style={styles.title}>{displayTitle}</Typography>
                    {description && (
                        <Typography variant="caption" numberOfLines={1}>{description}</Typography>
                    )}
                </View>
                {onPress && (
                    <MaterialCommunityIcons
                        name="chevron-right"
                        size={24}
                        color={variant === "error" ? theme.colors.error : theme.colors.primary}
                        style={styles.chevron}
                    />
                )}
            </TouchableOpacity>
        </View>
    );
}