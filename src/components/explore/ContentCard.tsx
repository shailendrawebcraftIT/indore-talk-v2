import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import CustomText from '@components/globle/CustomText';
import CustomLike from '@components/ui/CustomLike';
import CustomComment from '@components/ui/CustomComment';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon, newsLikeCount, newsViewCount } from '@utils/globle';
import { Calendar, Visible } from '@assets/icons/svg';
import CustomShare from '@components/ui/CustomShare';
// @ts-ignore
import _ from 'lodash';
import CustomViewCount from '@components/ui/CustomViewCount';

interface InfoRowProps {
    icon: string;
    color: string;
    text: string;
    style?: object;
    size?: number;
}

interface ContentCardProps {
    item: any;
    setDetailData?: () => void;
}


const InfoRow = memo(({ icon, color, text, style, size }: InfoRowProps) => (
    <View style={styles.infoRow}>
        <SvgXml
            xml={handleSvgIcon({ iconColor: color, iconName: icon, iconStroke: Colors.White })}
            width={size}
            height={size}
        />
        <CustomText style={style}>{text}</CustomText>
    </View>
));

const ContentCard = ({ item }: ContentCardProps) => {
    const date = _.isNil(item?.created_at) ? new Date() : new Date(item?.created_at);
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    const formattedDate = new Intl.DateTimeFormat('en-GB', options).format(date);

    return (
        <View style={styles.contentContainer}>
            <CustomText style={styles.textStyle} numberOfLines={2}>
                {item?.heading}
            </CustomText>
            <View style={styles.footerRow}>
                <View style={styles.iconContainer}>
                    {/* <CustomLike item={item} defaultCount={newsLikeCount} /> */}
                    {/* <CustomComment item={item} /> */}
                    <CustomShare item={item} type="home/explore" />
                </View>
                <View style={styles.infoContainer}>
                    {/* <CustomViewCount count={item?.view_count} defaultCount={newsViewCount} /> */}
                    <InfoRow
                        icon={Calendar}
                        color={Colors.White}
                        text={formattedDate}
                        style={styles.dateStyle}
                        size={screenWidth * 0.048}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    contentContainer: {
        padding: screenWidth * 0.04,
        gap: screenWidth * 0.025,
    },
    textStyle: {
        color: Colors.White,
        fontSize: fontSize.h14,
        fontFamily: SemiBold,
        lineHeight: screenWidth * 0.05,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
    },
    iconContainer: {
        flexDirection: 'row',
        gap: screenWidth * 0.04,
    },
    infoContainer: {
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
});

export default memo(ContentCard);
