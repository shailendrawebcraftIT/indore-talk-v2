import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import YoutubeIframe from 'react-native-youtube-iframe';
import ContentCard from './ContentCard';
import { screenWidth } from '@constants/Scaling';

interface NewsCardProps {
    item?: any
    contentStatus?: boolean;

}

const YoutubeCard: React.FC<NewsCardProps> = memo(({ item }) => {
    const getVideoIdFromUrl = (url: string): string | null => {
        const regex = /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]+)|(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=)?([a-zA-Z0-9_-]{11})/;
        const matches = url.match(regex);
        if (matches) {
            return matches[1] || matches[2] || null;
        }
        return null;
    };
    return (
        <View style={styles.container}>
            <YoutubeIframe
                // @ts-ignore
                videoId={getVideoIdFromUrl(item)}
                height={screenWidth / 2}
                width={screenWidth * 0.915}
                play={false}
                onChangeState={event => { /* console.log(event) */ }}
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        width: '100%',
        overflow: 'hidden',

    },
    descriptionContainer: {
        padding: screenWidth * 0.04,
        paddingTop: 0,
    },
});

export default YoutubeCard;
