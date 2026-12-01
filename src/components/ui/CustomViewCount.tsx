import React from 'react';
import { StyleSheet, View } from 'react-native';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth } from '@constants/Scaling';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Visible } from '@assets/icons/svg';

interface CustomLikeProps {
    count?: any;
    defaultCount?: any
}

const CustomViewCount: React.FC<CustomLikeProps> = ({ count, defaultCount }) => {

    const formatNumber = () => {
        const newCount = defaultCount ? defaultCount + count : count

        if (newCount >= 1000) {
            const formattedCount = (newCount / 1000).toFixed(1) + 'k';
            return formattedCount;
        }

        return newCount?newCount.toString():0;
    };


    return (
        <View style={styles.container}>
            <SvgXml
                xml={handleSvgIcon({ iconColor: Colors.White, iconName: Visible })}
                width={screenWidth * 0.055}
                height={screenWidth * 0.055}
            />
            <CustomText style={styles.textStyle}>
                {formatNumber()}
            </CustomText>
        </View>

    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    textStyle: {
        color: Colors.White,
        fontSize: fontSize.h12,
        fontFamily: Medium,
    }
});

export default CustomViewCount;


