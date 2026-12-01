import { ActivityIndicator, Modal, View } from "react-native";
import Typography from "../Typography";
import { useTheme } from "../../theme/useTheme";
import { createStyles } from "./styles";

interface LoadingOverlayProps {
    visible: boolean;
    message: string;
}

export default function LoadingOverlay({ visible, message }: LoadingOverlayProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    return (
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
            <View style={styles.overlay} accessibilityViewIsModal accessibilityLiveRegion="polite">
                <View style={styles.card}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Typography variant="h4">{message}</Typography>
                </View>
            </View>
        </Modal>
    );
}
