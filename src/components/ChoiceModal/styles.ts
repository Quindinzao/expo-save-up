import { StyleSheet } from "react-native";
import { Theme } from "../../styles/theme";

export const createStyles = (theme: Theme) => StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: theme.colors.overlay,
        justifyContent: "center",
        padding: theme.spacing.s24,
    },
    card: {
        backgroundColor: theme.colors.background,
        borderRadius: theme.radius.lg,
        padding: theme.spacing.s24,
        gap: theme.spacing.s16,
    },
    message: {
        color: theme.colors.placeholder,
    },
    options: {
        gap: theme.spacing.s08,
    },
    option: {
        height: theme.spacing.s48,
        paddingHorizontal: theme.spacing.s16,
        borderRadius: theme.radius.md,
        borderWidth: theme.spacing.s01,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.item,
        justifyContent: "center",
    },
    destructiveText: {
        color: theme.colors.error,
    },
    cancel: {
        height: theme.spacing.s48,
        alignItems: "center",
        justifyContent: "center",
    },
    cancelText: {
        color: theme.colors.placeholder,
    },
});
