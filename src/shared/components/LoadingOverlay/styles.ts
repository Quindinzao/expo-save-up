import { StyleSheet } from "react-native";
import { Theme } from "../../theme/theme";

export const createStyles = (theme: Theme) => StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: theme.colors.overlay,
        alignItems: "center",
        justifyContent: "center",
    },
    card: {
        backgroundColor: theme.colors.background,
        borderRadius: theme.radius.lg,
        paddingVertical: theme.spacing.s24,
        paddingHorizontal: theme.spacing.s32,
        alignItems: "center",
        gap: theme.spacing.s16,
    },
});
