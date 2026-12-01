import React, { memo, useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { screenWidth } from '@constants/Scaling';
import ContentCard from './ContentCard';
import { Colors } from '@constants/Colors';
import { IMG_URL } from '@utils/urls';
import { navigate } from '@utils/navigationUtils';
import CustomRenderHtml from './RenderHtml';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import Swiper from '@components/events/Swiper';

interface NewsCardProps {
    item?: any;
    contentStatus?: boolean;
    loading?: boolean;
}

const ImageCard: React.FC<NewsCardProps> = memo(({ item, contentStatus = false, loading }) => {
    const [imageHeight, setImageHeight] = useState(screenWidth / 1.61);

    const handlePress = useCallback(() => {
        if (!contentStatus) {
            navigate('ExploreDetail', { item: item, id: item?.id });
        }
    }, [contentStatus, item]);

    const getImageSource = (imageUri: string) => {
        return imageUri.startsWith('/dummy/blank.jpg') ? IMG_URL + imageUri : imageUri;
    };

    const onImageLoad = (event: any) => {
        const { width: originalWidth, height: originalHeight } = event.nativeEvent.source;
        const aspectRatio = originalWidth / originalHeight;
        const newHeight = screenWidth / aspectRatio;
        setImageHeight(newHeight);
    };

    const renderImage = () => (
        <Image
            source={{ uri: getImageSource(item.bannerimage[0]) }}
            style={[styles.imageStyle, { height: imageHeight }]}
            onLoad={onImageLoad}
            accessible
            accessibilityLabel="Banner Image"
        />
    );

    const renderShimmerPlaceholders = () => (
        <View style={styles.shimmerContainer}>
            {Array.from({ length: 3 }).map((_, index) => (
                <ShimmerPlaceholder
                    key={index}
                    LinearGradient={LinearGradient}
                    style={styles.icon}
                    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                />
            ))}
        </View>
    );

    return (
        <Pressable
            disabled={contentStatus}
            onPress={handlePress}
            style={styles.container}
        >
            {item?.bannerimage && (
                contentStatus ? <Swiper item={item} /> : renderImage()
            )}
            <ContentCard item={item} />
            {contentStatus && !loading ? (
                <View style={styles.descriptionContainer}>
                    <CustomRenderHtml source={item?.description} />
                </View>
            ) : contentStatus ? renderShimmerPlaceholders() : null}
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
    imageStyle: {
        width: '100%',
        resizeMode: 'cover',
        objectFit: 'fill',
    },
    descriptionContainer: {
        padding: screenWidth * 0.04,
        paddingTop: 0,
    },
    shimmerContainer: {
        gap: screenWidth * 0.03,
        marginVertical: screenWidth * 0.05,
    },
    icon: {
        width: '92%',
        alignSelf: 'center',
        height: screenWidth * 0.05,
        borderRadius: 4,
    },
});

export default ImageCard;

