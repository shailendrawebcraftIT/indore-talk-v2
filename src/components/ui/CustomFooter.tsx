import React, { FC, memo } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { fontSize, Medium, screenHeight, screenWidth } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import CustomText from '@components/globle/CustomText';

interface Props {
    bottom?: any;
    currentPage: number
    dots: any[];
    handleNext: () => void;
    handleSkip: () => void;

}
const CustomFooter: FC<Props> = ({
    bottom,
    currentPage,
    dots,
    handleNext,
    handleSkip }) => {
    return (
        <View style={[styles.footerContainer,
        { paddingBottom: bottom }]}>
            {currentPage !== 2 ?
                <TouchableOpacity activeOpacity={0.7} onPress={handleSkip} style={[styles.button, {
                    paddingRight: 20
                }]}>
                    <CustomText style={styles.buttonText}>
                        Skip
                    </CustomText>
                </TouchableOpacity>
                :
                <View style={{ width: 50 }} />

            }
            <View style={[styles.paginationContainer, { paddingBottom: bottom }]}>
                {dots.map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            {
                                backgroundColor: index === currentPage ? Colors.Primary : Colors.Primary,
                                opacity: index === currentPage ? 1 : 0.3,
                            }
                        ]}
                    />
                ))}
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={handleNext} style={[styles.button, {
                paddingLeft: 20
            }]}>
                <CustomText style={styles.buttonText}>
                    Next
                </CustomText>
            </TouchableOpacity>
        </View>
    );
};

export default memo(CustomFooter);

const styles = StyleSheet.create({

    paginationContainer: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    dot: {
        width: fontSize.h10,
        height: fontSize.h10,
        borderRadius: 5,
        marginHorizontal: 5,
    },
    footerContainer: {
        position: 'absolute',
        bottom: screenWidth * 0.04,
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: screenWidth * 0.05,
    },
    button: {
        paddingTop: 5,
        paddingBottom: 5,
    },
    buttonText: {
        color: Colors.Grey,
        fontSize: fontSize.h18,
        fontFamily: Medium,
    },
});
