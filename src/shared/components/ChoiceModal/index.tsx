import { Modal, Pressable, TouchableOpacity, View } from "react-native";
import Typography from "../Typography";
import { useTheme } from "../../theme/useTheme";
import { createStyles } from "./styles";

export interface ChoiceOption {
    label: string;
    onPress: () => void;
    destructive?: boolean;
}

interface ChoiceModalProps {
    visible: boolean;
    title: string;
    message?: string;
    options: ChoiceOption[];
    cancelLabel?: string;
    onCancel: () => void;
}

export default function ChoiceModal({
    visible,
    title,
    message,
    options,
    cancelLabel = "Cancelar",
    onCancel,
}: ChoiceModalProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <Pressable style={styles.overlay} onPress={onCancel}>
                <Pressable style={styles.card}>
                    <Typography variant="h3">{title}</Typography>
                    {message && (
                        <Typography variant="body" style={styles.message}>{message}</Typography>
                    )}

                    <View style={styles.options}>
                        {options.map((option) => (
                            <TouchableOpacity
                                key={option.label}
                                activeOpacity={0.7}
                                style={styles.option}
                                onPress={option.onPress}
                                accessibilityRole="button"
                            >
                                <Typography
                                    variant="h4"
                                    style={option.destructive ? styles.destructiveText : undefined}
                                >
                                    {option.label}
                                </Typography>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        style={styles.cancel}
                        onPress={onCancel}
                        accessibilityRole="button"
                    >
                        <Typography variant="h4" style={styles.cancelText}>{cancelLabel}</Typography>
                    </TouchableOpacity>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
