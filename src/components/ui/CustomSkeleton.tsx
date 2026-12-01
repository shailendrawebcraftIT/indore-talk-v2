import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceHolder from 'react-native-shimmer-placeholder'
import { fontSize, screenWidth } from '@constants/Scaling';
import { Colors } from '@constants/Colors';

const CustomSkeleton = () => {
    return (
        <View style={styles.container}>
            
            <ShimmerPlaceHolder
                style={styles.image}
                LinearGradient={LinearGradient}
                shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
            />
            <ShimmerPlaceHolder
                LinearGradient={LinearGradient}
                style={styles.title}
                shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
            />
            <View style={styles.iconContainer}>
                <ShimmerPlaceHolder
                    LinearGradient={LinearGradient}
                    style={styles.icon}
                    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                />
                <ShimmerPlaceHolder
                    LinearGradient={LinearGradient}
                    style={styles.icon}
                    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                />
                <ShimmerPlaceHolder
                    LinearGradient={LinearGradient}
                    style={styles.icon}
                    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
                />
            </View>
        </View>
    )
}

export default CustomSkeleton

const styles = StyleSheet.create({
    container: {
        width: '92%',
        alignSelf: 'center',
        marginTop: screenWidth * 0.05,
        borderWidth: 0.6,
        borderColor: Colors.Border,
        borderRadius: 4,
        padding: screenWidth * 0.03,
        gap: screenWidth * 0.03,

    },
    image: {
        width: '100%',
        alignSelf: 'center',
        height: screenWidth / 2,
        borderRadius: 4

    },
    title: {
        width: '100%',
        alignSelf: 'center',
        height: screenWidth / 15,
        borderRadius: 4
    },
    iconContainer: {
        flexDirection: 'row',
        width: '100%',
        alignSelf: 'center',
        justifyContent: 'space-between'
    },
    icon: {
        width: '32%',
        alignSelf: 'center',
        height: screenWidth / 15,
        borderRadius: 4
    },
})