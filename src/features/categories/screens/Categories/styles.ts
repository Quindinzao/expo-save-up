import { StyleSheet } from "react-native";
import { Theme } from "../../../../shared/theme/theme";

export const createStyles = (theme: Theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    list: {
        flex: 1,
        width: '100%',
    },
    listContent: {
        paddingHorizontal: theme.spacing.s16,
        paddingBottom: theme.spacing.s32,
    },
    sectionTitle: {
        marginTop: theme.spacing.s16,
        marginBottom: theme.spacing.s08,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: theme.spacing.s48,
    },
    emptyText: {
        color: theme.colors.placeholder,
    },
});
