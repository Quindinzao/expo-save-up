import { StyleSheet } from "react-native";
import { Theme } from "../../../../shared/theme/theme";

export const createStyles = (theme: Theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: theme.spacing.s24,
        paddingTop: theme.spacing.s24,
        gap: theme.spacing.s24,
        alignItems: "center"
    },
    dataSection: {
        gap: theme.spacing.s08,
        marginTop: theme.spacing.s08,
    },
});
