import { useState, useRef, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleProp,
    ViewStyle,
    TouchableOpacityInstance,
    useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import Typography from "../Typography";
import { useTheme } from "../../theme/useTheme";
import { createStyles } from "./styles";

export interface DropdownOption {
    label: string;
    value: string;
}

interface DropdownProps {
    label: string;
    options: DropdownOption[];
    value?: string;
    placeholder?: string;
    onChange?: (option: DropdownOption) => void;
    style?: StyleProp<ViewStyle>;
}

const MAX_VISIBLE_ITEMS = 4;
const DROPDOWN_GAP = 4;
const SCREEN_MARGIN = 16;

export default function Dropdown({
    label,
    options,
    value,
    placeholder = "Selecione...",
    onChange,
    style,
}: DropdownProps) {
    const { theme } = useTheme();
    const styles = createStyles(theme);

    const [isOpen, setIsOpen] = useState(false);
    const [dropdownLayout, setDropdownLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
    const triggerRef = useRef<TouchableOpacityInstance>(null);
    const listRef = useRef<FlatList<DropdownOption>>(null);
    const { height: windowHeight } = useWindowDimensions();
    const insets = useSafeAreaInsets();

    const selectedOption = options.find((opt) => opt.value === value);

    const itemHeight = theme.spacing.s48 + theme.spacing.s01;
    const contentHeight = options.length * itemHeight + theme.spacing.s01;
    const preferredHeight = Math.min(contentHeight, itemHeight * MAX_VISIBLE_ITEMS + theme.spacing.s01);
    const triggerBottom = dropdownLayout.y + dropdownLayout.height + DROPDOWN_GAP;
    const spaceBelow = windowHeight - insets.bottom - SCREEN_MARGIN - triggerBottom;
    const spaceAbove = dropdownLayout.y - DROPDOWN_GAP - insets.top - SCREEN_MARGIN;
    const opensUpward = dropdownLayout.y + dropdownLayout.height / 2 > windowHeight / 2;
    const maxHeight = Math.max(itemHeight, Math.min(preferredHeight, opensUpward ? spaceAbove : spaceBelow));
    const isScrollable = contentHeight > maxHeight;

    const handleOpen = useCallback(() => {
        triggerRef.current?.measureInWindow((x, y, width, height) => {
            setDropdownLayout({ x, y, width, height });
            setIsOpen(true);
        });
    }, []);

    const handleSelect = useCallback(
        (option: DropdownOption) => {
            onChange?.(option);
            setIsOpen(false);
        },
        [onChange]
    );

    return (
        <View style={[styles.container, style]}>
            <Typography variant="h5">{label}</Typography>

            <TouchableOpacity
                ref={triggerRef}
                activeOpacity={0.7}
                style={styles.trigger}
                onPress={handleOpen}
                accessibilityRole="button"
                accessibilityLabel={`${label}: ${selectedOption ? selectedOption.label : placeholder}`}
                accessibilityState={{ expanded: isOpen }}
            >
                <Text style={selectedOption ? styles.triggerText : styles.placeholderText}>
                    {selectedOption ? selectedOption.label : placeholder}
                </Text>
                <Feather
                    name={isOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={theme.colors.placeholder}
                />
            </TouchableOpacity>

            <Modal
                visible={isOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setIsOpen(false)}
            >
                <TouchableOpacity
                    style={styles.overlay}
                    activeOpacity={1}
                    onPress={() => setIsOpen(false)}
                >
                    <View
                        style={[
                            styles.dropdown,
                            {
                                left: dropdownLayout.x,
                                width: dropdownLayout.width,
                                maxHeight,
                            },
                            opensUpward
                                ? { bottom: windowHeight - dropdownLayout.y + DROPDOWN_GAP }
                                : { top: triggerBottom },
                        ]}
                    >
                        <FlatList
                            ref={listRef}
                            data={options}
                            keyExtractor={(item) => item.value}
                            scrollEnabled={isScrollable}
                            showsVerticalScrollIndicator={isScrollable}
                            persistentScrollbar={isScrollable}
                            nestedScrollEnabled
                            bounces={false}
                            onLayout={() => {
                                if (isScrollable) listRef.current?.flashScrollIndicators();
                            }}
                            ItemSeparatorComponent={() => <View style={styles.separator} />}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    style={[
                                        styles.option,
                                        item.value === value && styles.optionSelected,
                                    ]}
                                    onPress={() => handleSelect(item)}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: item.value === value }}
                                >
                                    <Text style={styles.optionText}>{item.label}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}
