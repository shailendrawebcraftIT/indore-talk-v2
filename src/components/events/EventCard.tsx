import React, { memo, useState } from 'react';
import { Image, Pressable, StyleSheet, View, Dimensions } from 'react-native';
import { fontSize, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import { IMG_URL } from '@utils/urls';
import { navigate } from '@utils/navigationUtils';
import ContentCard from './ContentCard';
import CustomText from '@components/globle/CustomText';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Location } from '@assets/icons/svg';
import LinearGradient from 'react-native-linear-gradient';
// @ts-ignore
import _ from 'lodash';
interface NewsCardProps {
    item?: any;
}

const EventCard: React.FC<NewsCardProps> = memo(({ item }) => {
    const [imageHeight, setImageHeight] = useState(screenWidth / 1.61);

    const handlePress = () => {
        navigate('EventDetail', { item: item, id: item?.id });
    };

    const getImageSource = (imageUri: string) => {
        return imageUri?.startsWith('/dummy/blank.jpg') ? IMG_URL + imageUri : imageUri;
    };
    const date = _.isNil(item?.start_time) ? new Date() : new Date(item.start_time);
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
    const formattedDate = new Intl.DateTimeFormat('en-GB', options).format(date);

    const InfoRow = memo(({ icon, text, style, color }: any) => (
        <View style={styles.infoRow}>
            <SvgXml
                xml={handleSvgIcon({ iconColor: color, iconName: icon })}
                width={screenWidth * 0.05}
                height={screenWidth * 0.05}
            />
            <CustomText numberOfLines={1} style={style}>{text}</CustomText>
        </View>
    ));

    const onImageLoad = (event: any) => {
        const { width: originalWidth, height: originalHeight } = event.nativeEvent.source;
        const aspectRatio = originalWidth / originalHeight;
        const newHeight = screenWidth / aspectRatio;
        setImageHeight(newHeight);
    };

    return (
        <Pressable onPress={handlePress} style={styles.container}>
            {item?.bannerimage && (
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: getImageSource(item.bannerimage[0]) }}
                        style={[styles.imageStyle, { height: imageHeight }]}
                        onLoad={onImageLoad}
                    />
                    <LinearGradient
                        colors={[
                            'rgba(0, 0, 0, 0.01)',
                            'rgba(0, 0, 0, 0.4)',
                            'rgba(0, 0, 0, 0.8)',
                        ]}
                        style={styles.gradientContainer}
                    >
                        <View style={styles.overlayContent}>
                            <View style={styles.dateContainer}>
                                <CustomText style={styles.dateText}>{formattedDate}</CustomText>
                            </View>
                            <View>
                                <CustomText style={styles.textStyle} numberOfLines={1}>
                                    {item?.heading}
                                </CustomText>
                                {item?.addressevent && (
                                    <View style={styles.addressContainer}>
                                        <InfoRow
                                            icon={Location}
                                            color={Colors.Primary}
                                            text={item?.addressevent}
                                            style={styles.dateStyle}
                                        />
                                    </View>
                                )}
                            </View>
                        </View>
                    </LinearGradient>
                </View>
            )}
            <ContentCard item={item} />
        </Pressable>
    );
});

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderRadius: 4,
        overflow: 'hidden',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.Border,

    },
    imageContainer: {
        width: '100%',
    },

    imageStyle: {
        width: '100%',
        resizeMode: 'cover',
        objectFit: 'fill'
    },
    gradientContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
    },
    overlayContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: screenWidth * 0.03,
        width: '100%',
        paddingHorizontal: screenWidth * 0.04,
        paddingBottom: screenWidth * 0.01,
    },
    dateContainer: {
        backgroundColor: '#F8F8FA',
        borderRadius: 12,
        width: screenWidth * 0.15,
        height: screenWidth * 0.07,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dateText: {
        fontSize: fontSize.h12,
        color: Colors.Primary,
        fontFamily: SemiBold,
    },
    textStyle: {
        color: Colors.White,
        fontSize: fontSize.h14,
        fontFamily: SemiBold,
        width: screenWidth / 1.6,
    },
    addressContainer: {
        width: '85%',
    },
    infoRow: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    dateStyle: {
        color: Colors.White,
        fontSize: fontSize.h12,
        fontFamily: Regular,
    },
});

export default EventCard;
