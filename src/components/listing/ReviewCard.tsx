import { TouchableOpacity, StyleSheet, View } from 'react-native'
import React from 'react'
import { Colors } from '@constants/Colors'
import { fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling'
import CustomText from '@components/globle/CustomText'
import { SvgXml } from 'react-native-svg'
import { handleSvgIcon } from '@utils/globle'
import { About, Star } from '@assets/icons/svg'
import Toast from 'react-native-toast-message'

const ReviewCard = ({ item }: any) => {
    return (
        <View style={styles.reviewMainContainer}>
            <View style={styles.reviewRow}>
                <CustomText style={styles.name}>
                    {item?.name ? item?.name : 'Anonymous'}
                </CustomText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: screenWidth * 0.03 }}>
                    <View style={styles.reviewContainer}>
                        <CustomText style={styles.reviewText}>{item?.rating}</CustomText>
                        <SvgXml xml={handleSvgIcon({ iconColor: Colors.Yellow, iconName: Star })} width={screenWidth * 0.03} height={screenWidth * 0.03} />
                    </View>
                    <TouchableOpacity
                    activeOpacity={0.7}
                        onPress={() => {
                            Toast.show({
                                type: 'successToast',
                                props: {
                                    msg: 'Report have been sent successfully to admin'
                                }
                            })
                        }}
                    >
                        <SvgXml xml={handleSvgIcon({ iconColor: Colors.White, iconName: About })} width={screenWidth * 0.05} height={screenWidth * 0.05} />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.titleContainer}>
                <CustomText style={styles.titleTextBold}>
                    {item?.title}
                </CustomText>
                <CustomText style={styles.review}>
                    {item?.review}
                </CustomText>
            </View>
        </View>
    )
}

export default ReviewCard

const styles = StyleSheet.create({
    reviewMainContainer: {
        width: '100%',
        backgroundColor: '#252525',
        borderRadius: 4,
        padding: screenWidth * 0.03,
        marginTop: screenWidth * 0.02,
    },
    reviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    reviewContainer: {
        backgroundColor: '#151515',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: screenWidth * 0.02,
        borderRadius: 4
    },
    reviewText: {
        fontFamily: SemiBold,
        fontSize: fontSize.h12,
        paddingTop: 2.4
    },
    titleContainer: {
        marginTop: screenWidth * 0.01,
        gap: 3
    },
    name: {
        fontFamily: SemiBold,
        fontSize: fontSize.h14,
        textTransform: 'capitalize'
    },
    titleTextBold: {
        fontFamily: Medium,
        fontSize: fontSize.h13,
    },
    review: {
        fontFamily: Regular,
        fontSize: fontSize.h11,
        textAlign: 'justify',
    },
})