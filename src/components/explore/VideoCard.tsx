import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Video from 'react-native-video';
import ContentCard from './ContentCard';
import { Colors } from '@constants/Colors';
import CustomRenderHtml from './RenderHtml';
import { screenHeight, screenWidth } from '@constants/Scaling';
import { navigate } from '@utils/navigationUtils';
import { useIsFocused } from '@react-navigation/native';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { mute, unmute } from '@assets/icons/svg';

interface VideoPlayerProps {
    item?: any;
    pause?: boolean;
    contentStatus?: boolean;
}

const VideoCard: React.FC<VideoPlayerProps> = ({ item, pause, contentStatus = false }) => {
    const isFocused = useIsFocused();
    const [isMuted, setIsMuted] = useState(false);
    const handlePress = () => {
        if (!contentStatus && item) {
            navigate('ExploreDetail', { item: item, id: item?.id });
        }
    };

    const toggleMute = () => {
        setIsMuted(!isMuted);
    };

    return (
        <Pressable
            disabled={contentStatus}
            onPress={handlePress}
            style={styles.container}
        >
            <View style={styles.container}>
                <View style={styles.videoContainer}>
                    <Video
                        source={{ uri: item?.videos }}
                        style={styles.backgroundVideo}
                        resizeMode="stretch"
                        paused={isFocused ? pause : true}
                        repeat={true}
                        volume={isMuted ? 0 : 1}
                        bufferConfig={{
                            minBufferMs: 3000,
                            maxBufferMs: 5000,
                            bufferForPlaybackMs: 3000,
                            bufferForPlaybackAfterRebufferMs: 3000,
                        }}
                    />
                    {/* Mute Button */}
                    <TouchableOpacity style={styles.muteButton} onPress={toggleMute}>
                        <SvgXml
                            xml={handleSvgIcon({ iconName: isMuted ? mute : unmute, iconColor: Colors.White })}
                            width={screenWidth * 0.05}
                            height={screenWidth * 0.05}
                        />
                    </TouchableOpacity>
                </View>
                <ContentCard item={item} />
                {contentStatus && item?.description && (
                    <View style={styles.descriptionContainer}>
                        <CustomRenderHtml source={item?.description} />
                    </View>
                )}
            </View>

        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: Colors.Border,
        overflow: 'hidden',
        borderRadius: 4,
    },
    videoContainer: {
        height: screenHeight * 0.71,
        position: 'relative',
    },
    backgroundVideo: {
        width: '100%',
        height: '100%',
    },
    descriptionContainer: {
        padding: screenWidth * 0.04,
        paddingTop: 0,
    },
    muteButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderRadius: 20,
        padding: 8,
    },
});

export default VideoCard;
