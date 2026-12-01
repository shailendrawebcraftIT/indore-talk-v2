import { StyleSheet, Text, TextStyle } from 'react-native';
import React, { FC, ReactNode } from 'react';
import { Colors } from '@constants/Colors';
import { fontSize, Regular } from '@constants/Scaling';

interface Props {
    variant?:
    'h1' |
    'h2' |
    'h3' |
    'h4' |
    'h5' |
    'h6' |
    'h7' |
    'h8' |
    'h9' |
    'body';
    children: ReactNode;
    style?: TextStyle;
    numberOfLines?: number;
}

const CustomText: FC<Props> = ({ variant = 'h1', children, style, numberOfLines }) => {
    const fontSizes = {
        h1: fontSize.h22,
        h2: fontSize.h20,
        h3: fontSize.h18,
        h4: fontSize.h16,
        h5: fontSize.h14,
        h6: fontSize.h12,
        h7: fontSize.h10,
        h8: fontSize.h9,
        h9: fontSize.h8,
        body: fontSize.h14
    };

    const size = fontSizes[variant] || fontSizes.body;

    return (
        <Text
            numberOfLines={numberOfLines !== undefined ? numberOfLines : undefined}
            style={[styles.textStyle, { fontSize: size }, style]}
        >
            {children}
        </Text>
    );
};

export default CustomText;

const styles = StyleSheet.create({
    textStyle: {
        color: Colors.White,
        fontFamily: Regular,
    }
});
