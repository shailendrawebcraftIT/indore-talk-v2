import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import CustomText from './CustomText';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { DataNoTFound, Empty } from '@assets/svg';

const EmptyData = () => {
    return (
        <View style={styles.container}>

            <SvgXml
                xml={handleSvgIcon({ iconName: Empty })}
                width={90}
                height={90}
            />
            <CustomText variant='h3' style={{ fontFamily: SemiBold, marginTop: screenWidth * 0.07 }} >
                No Result Found
            </CustomText>
            <Text style={styles.message}>
                No data available at the moment.
                {'\n'} Please check back later.
            </Text>
        </View>
    );
}

export default EmptyData;

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        // borderWidth: 1,
        borderColor: Colors.Border,
        width: '92%',
        alignSelf: 'center',
        borderRadius: 4,
        marginVertical: screenWidth * 0.2,
        padding: 20,
    },
    image: {
        width: screenWidth / 2,
        height: screenWidth / 3,
        resizeMode: 'contain',
        marginBottom: 20,
    },
    message: {
        fontSize: fontSize.h16,
        color: Colors.Black_30,
        fontFamily: Medium,
        textAlign: 'center',
        lineHeight: 22
    },
});
