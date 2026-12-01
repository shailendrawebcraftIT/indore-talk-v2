import React from 'react';
import { Image, StyleSheet, View, StatusBar } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { screenHeight, screenWidth } from '@constants/Scaling';
import { Colors } from '@constants/Colors';

const InternetConnection: React.FC = () => {
    const { top, bottom } = useSafeAreaInsets();
   
    return (
        <SafeAreaView style={[styles.container,
        { paddingTop: top, paddingBottom: bottom }]}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.Background} />
            <Image
                source={require('@assets/images/no_internet.png')}
                style={styles.logoStyle}
            />
            <View style={[styles.bottomContainer, { paddingBottom: bottom }]}>

                <Image
                    source={require('@assets/images/splash_bottom.png')}
                    style={styles.bottomImgStyle}
                />
            </View>
        </SafeAreaView>
    );
};

export default InternetConnection;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.Background,
        alignItems: 'center',
    },
    logoStyle: {
        width: screenWidth * 0.64,
        height: screenHeight * 0.234,
        resizeMode: 'contain',
        marginTop: screenHeight * 0.22,

    },
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
    },
    centerImgStyle: {
        width: screenWidth * 0.60,
        height: screenHeight * 0.10,
        resizeMode: 'contain',
        alignSelf: 'center',
    },
    bottomImgStyle: {
        width: '100%',
        height: screenHeight * 0.20,
        resizeMode: 'contain',
        objectFit: 'fill'
    },
});
