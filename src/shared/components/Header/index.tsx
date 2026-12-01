import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { IconName } from '../../types/icon';
import Typography from '../Typography';
import { useTheme } from '../../theme/useTheme';
import { createStyles } from './styles';

interface ScreenHeaderProps {
    title: string;
    onBack?: () => void;
    rightAction?: {
        icon: IconName;
        onPress: () => void;
        accessibilityLabel: string;
    };
}

export default function Header({ title, onBack, rightAction }: ScreenHeaderProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    return (
        <View style={styles.container}>
            {onBack && (
                <TouchableOpacity
                    onPress={onBack}
                    style={styles.backButton}
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                >
                    <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.text} />
                </TouchableOpacity>
            )}
            <Typography variant="h1" style={styles.title} accessibilityRole="header">
                {title}
            </Typography>
            {rightAction && (
                <TouchableOpacity
                    onPress={rightAction.onPress}
                    style={styles.rightButton}
                    accessibilityRole="button"
                    accessibilityLabel={rightAction.accessibilityLabel}
                >
                    <MaterialCommunityIcons name={rightAction.icon} size={24} color={theme.colors.text} />
                </TouchableOpacity>
            )}
        </View>
    );
}
