import { StyleSheet, Text, TextStyle, Pressable, ViewStyle, TouchableOpacity } from 'react-native';
import React, { FC } from 'react';
import { fontSize, Regular } from '@constants/Scaling';
import { Colors } from '@constants/Colors';

interface Props {
    title?: string;
    disabled?: boolean;
    onPress?: () => void;
    style?: ViewStyle;
    textStyle?: TextStyle;
    accessibilityLabel?: string;
}

const CustomButton: FC<Props> = ({
    title = '',
    disabled = false,
    onPress,
    style,
    textStyle,
    accessibilityLabel
}) => {
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            disabled={disabled}
            onPress={onPress}
            style={[styles.container, style]}
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
        >
            <Text style={[styles.text, textStyle]}>
                {title}
            </Text>
        </TouchableOpacity>
    );
};

export default CustomButton;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        backgroundColor: Colors.Black,
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    },
    text: {
        fontSize: fontSize.h16,
        color: Colors.White,
        fontFamily: Regular
    }
});
