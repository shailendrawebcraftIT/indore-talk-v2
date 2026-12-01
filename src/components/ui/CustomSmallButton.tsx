import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Like, Right, Visible } from '@assets/icons/svg';

interface CustomLikeProps {
    onPress?: () => void;
    title?: string

}

const CustomSmallButton: React.FC<CustomLikeProps> = ({ onPress, title }) => {
    return (
        <TouchableOpacity activeOpacity={0.7}
            onPress={onPress}
            style={styles.detailButton}>
            <CustomText style={styles.detailButtonText}>
                {title}
            </CustomText>
            <SvgXml
                xml={handleSvgIcon({ iconColor: Colors.White, iconName: Right })}
                width={screenWidth * 0.04}
                height={screenWidth * 0.04}
            />
        </TouchableOpacity>

    );
};

const styles = StyleSheet.create({
    detailButton: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.Primary,
        borderRadius: 4,
        flexDirection: 'row',
        height: screenWidth * 0.07,
        gap: 6,
        paddingHorizontal: screenWidth * 0.025
    },
    detailButtonText: {
        fontSize: fontSize.h12,
        fontFamily: SemiBold,
    },
});

export default CustomSmallButton;


