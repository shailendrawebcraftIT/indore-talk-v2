import React, { memo } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { SvgXml } from 'react-native-svg';
import CustomText from '@components/globle/CustomText';
import CustomLike from '@components/ui/CustomLike';
import CustomShare from '@components/ui/CustomShare';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';
import { eventLikeCount, eventViewCount, handleSvgIcon } from '@utils/globle';
import { Right, Visible } from '@assets/icons/svg';
import { navigate } from '@utils/navigationUtils';
import CustomViewCount from '@components/ui/CustomViewCount';
import CustomSmallButton from '@components/ui/CustomSmallButton';



interface ContentCardProps {
    item: any;
    setDetailData?: () => void;
}

const ContentCard = memo(({ item }: ContentCardProps) => {

    const handlePress = () => {
        navigate('EventDetail', { item: item, id: item?.id });

    }

    return (
        <View style={styles.contentContainer}>
            <View style={styles.footerRow}>
                <View style={styles.iconContainer}>
                    <CustomLike item={item} defaultCount={eventLikeCount} />
                    <CustomShare item={item} type="event-home/event" />
                    <CustomViewCount count={item?.view_count} defaultCount={eventViewCount} />
                </View>
                <CustomSmallButton title='View Info'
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
        width: screenWidth * 0.25,
        gap: 6
    },
    detailButtonText: {
        fontSize: fontSize.h12,
        fontFamily: SemiBold,
    },
});

export default ContentCard;
