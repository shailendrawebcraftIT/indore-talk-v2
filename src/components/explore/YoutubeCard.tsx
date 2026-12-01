import React, { memo, useCallback } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import YoutubeIframe from 'react-native-youtube-iframe';
import ContentCard from './ContentCard';
import { Colors } from '@constants/Colors';
import { screenWidth } from '@constants/Scaling';
import { navigate } from '@utils/navigationUtils';
import CustomRenderHtml from './RenderHtml';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import LinearGradient from 'react-native-linear-gradient';

interface NewsCardProps {
    item?: any
    contentStatus?: boolean;
    loading?: boolean;


}

const YoutubeCard: React.FC<NewsCardProps> = memo(({ item, contentStatus = false, loading }) => {
    const getVideoIdFromUrl = (url: string): string | null => {
        const regex = /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]+)|(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=)?([a-zA-Z0-9_-]{11})/;
        const matches = url.match(regex);
        if (matches) {
            return matches[1] || matches[2] || null;
        }
        return null;
    };


    const handlePress = useCallback(() => {
        if (!contentStatus) {
            navigate('ExploreDetail', { item: item, id: item?.id });
        }
    }, [contentStatus, item]);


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
        <View

            style={styles.container}>
            <YoutubeIframe
                // @ts-ignore
                videoId={getVideoIdFromUrl(item?.videourl)}
                height={screenWidth / 2}
                width={screenWidth * 0.915}
                play={false}
                onChangeState={event => { /* console.log(event) */ }}
            />
            <TouchableOpacity
                onPress={handlePress}
                activeOpacity={1}
            >
                <ContentCard item={item} />
                {contentStatus && !loading ? (
                    <View style={styles.descriptionContainer}>
                        <CustomRenderHtml source={item.description} />
                    </View>
                ) : contentStatus ? renderShimmerPlaceholders() : null}
            </TouchableOpacity>
        </View>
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

export default YoutubeCard;
