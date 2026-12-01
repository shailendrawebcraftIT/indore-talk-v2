import React, { memo, useCallback } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import CustomText from '@components/globle/CustomText';
import CustomLike from '@components/ui/CustomLike';
import CustomShare from '@components/ui/CustomShare';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';
import { handleSvgIcon, listingLikeCount, listingViewCount } from '@utils/globle';
import { Right, Visible } from '@assets/icons/svg';
import { navigate } from '@utils/navigationUtils';
import CustomViewCount from '@components/ui/CustomViewCount';
import CustomSmallButton from '@components/ui/CustomSmallButton';

interface InfoRowProps {
    icon: any;
    size: number;
    text: string;
    style?: object;
    color?: any;
}

interface ContentCardProps {
    item: any;
    setDetailData?: () => void;
}

const InfoRow = memo(({ icon, text, style, color }: InfoRowProps) => (
    <View style={styles.infoRow}>
        <SvgXml
            xml={handleSvgIcon({ iconColor: color, iconName: icon })}
            width={screenWidth * 0.05}
            height={screenWidth * 0.05}
        />
        <CustomText numberOfLines={1} style={style}>{text}</CustomText>
    </View>
));

const ContentCard = memo(({ item }: ContentCardProps) => {
    const handlePress = useCallback(() => {
        navigate('ListingDetail', { item: item, id: item?.id });
    }, [item]);
    return (
        <View style={styles.contentContainer}>
            <View style={styles.footerRow}>
                <View style={styles.iconContainer}>
                    <CustomLike item={item} defaultCount={listingLikeCount} />
                    <CustomShare item={item} type="listing-home/business" />
                    <CustomViewCount count={item?.views_count} defaultCount={listingViewCount} />
                </View>

                <CustomSmallButton title='View Details'
                    onPress={handlePress}
                />
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    contentContainer: {
        paddingHorizontal: screenWidth * 0.04,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        paddingVertical: screenWidth * 0.03,
    },
    iconContainer: {
        flexDirection: 'row',
        gap: screenWidth * 0.04,
    },
    infoRow: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    dateStyle: {
        color: Colors.White,
        fontSize: fontSize.h12,
        fontFamily: Medium,

    },
    detailButton: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.Primary,
        borderRadius: 4,
        flexDirection: 'row',
        height: screenWidth * 0.07,
        width: screenWidth * 0.28,
        gap: 6
    },
    detailButtonText: {
        fontSize: fontSize.h12,
        fontFamily: SemiBold,
    },
});

export default ContentCard;

