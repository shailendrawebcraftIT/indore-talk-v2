import { Colors } from '@constants/Colors';
import { screenWidth } from '@constants/Scaling';
import { getImageSource } from '@utils/globle';
import React, { useRef, useEffect, useState } from 'react';
import { View, FlatList, Image, StyleSheet, ListRenderItemInfo, Dimensions, TouchableOpacity, Text } from 'react-native';

// @ts-ignore
const Swiper: React.FC<SwiperProps> = ({ item }) => {
    const flatListRef = useRef<FlatList<string>>(null);
    const scrollInterval = useRef<NodeJS.Timeout | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [imageHeight, setImageHeight] = useState(screenWidth / 1.61);


    useEffect(() => {
        const scroll = () => {
            if (flatListRef.current) {
                const nextIndex = (currentIndex + 1) % (item?.bannerimage.length || 1);
                flatListRef.current.scrollToIndex({
                    index: nextIndex,
                    animated: true,
                });
                setCurrentIndex(nextIndex);
            }
        };

        scrollInterval.current = setInterval(scroll, 5000);
        //@ts-ignore
        return () => clearInterval(scrollInterval.current);
    }, [currentIndex, item?.bannerimage]);

    const onImageLoad = (event: any) => {
        const { width: originalWidth, height: originalHeight } = event.nativeEvent.source;
        const aspectRatio = originalWidth / originalHeight;
        const newHeight = screenWidth / aspectRatio;
        setImageHeight(newHeight);
        // console.log(event)
    };

    const onImageLoadError = () => {
        console.error('Failed to load image');
    };

    const renderItem = ({ item: imageUri }: ListRenderItemInfo<string>) => (
        <Image
            source={{ uri: getImageSource(imageUri) }}
            style={[styles.imageStyle, { height: imageHeight }]}
            onLoad={onImageLoad}
            onError={onImageLoadError}
        />
    );

    const handleScroll = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const index = Math.floor(contentOffsetX / screenWidth);
        setCurrentIndex(index);
    };

    const renderDots = () => {
        return (
            <View style={styles.dotsContainer}>

                {item?.bannerimage?.map((_:any, index:any) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            currentIndex === index ? styles.activeDot : styles.inactiveDot,
                        ]}
                    />
                ))}
            </View>
        );
    };

    return (
        <View style={styles.imageContainer}>
            {item?.bannerimage && (
                <FlatList
                    ref={flatListRef}
                    data={item.bannerimage}
                    renderItem={renderItem}
                    keyExtractor={(item:any) => item?.id}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onScroll={handleScroll}
                />
            )}
            {/* {renderDots()} */}
        </View>
    );
};

const styles = StyleSheet.create({
    imageContainer: {
        width: '100%',
        borderRadius: 4,
        position: 'relative',
    },
    imageStyle: {
        width: screenWidth / 1.09,
        resizeMode: 'cover',
        borderRadius: 4,
        objectFit: 'fill',
        maxHeight: screenWidth
    },
    dotsContainer: {
        position: 'absolute',
        bottom: screenWidth * 0.05,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        margin: 4,
    },
    activeDot: {
        backgroundColor: Colors.LightSecondary,
    },
    inactiveDot: {
        backgroundColor: Colors.Primary,
    },
});

export default Swiper;

