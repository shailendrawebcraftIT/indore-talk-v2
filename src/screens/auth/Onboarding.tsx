import React, { FC, useState, useRef } from 'react';
import { StyleSheet, View, Animated, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Swiper from 'react-native-swiper';
import { fontSize, Medium, screenWidth } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import CustomText from '@components/globle/CustomText';
import { SvgXml } from 'react-native-svg';
import { onboardingImage1, onboardingImage2, onboardingImage3 } from '@assets/svg';
import { replace } from '@utils/navigationUtils';
import CustomFooter from '@components/ui/CustomFooter';
import Wrapper from '@components/globle/Wrapper';
import { useRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const Onboarding: FC = () => {
    const { bottom } = useSafeAreaInsets();
    const route = useRoute();
    const params = route?.params;
    const [currentPage, setCurrentPage] = useState<number>(0);
    const swiperRef = useRef<Swiper | null>(null);
    const dots = Array.from({ length: 3 }, (_, index) => index);

    const handleIndexChanged = (index: number) => {
        setCurrentPage(index);
    };

    const handleNext = () => {
        if (currentPage < 2) {
            swiperRef.current?.scrollBy(1);
            return;
        }
        // @ts-ignore
        if (params?.screenName === 'Splash') {
            replace('Login');
            return;
        }
        return replace('BottomTab');
    };

    const handleSkip = () => {
        // @ts-ignore
        if (params?.screenName === 'Splash') {
            replace('Login');
            return;
        }
        return replace('BottomTab');
    };

    return (
        <Wrapper style={styles.container}>
            <Swiper
                loop={false}
                index={currentPage}
                onIndexChanged={handleIndexChanged}
                showsPagination={false}
                ref={swiperRef}
                autoplay
                autoplayTimeout={10}
            >
                {/* Onboarding 1 */}
                <View style={styles.pageContainer}>
                    <Animated.View style={[styles.imageContainer, { opacity: currentPage === 0 ? 1 : 0.5 }]}>
                        <SvgXml xml={onboardingImage1}
                            style={styles.logoStyle}
                            width={screenWidth * 0.53}
                            height={screenWidth * 0.72}
                        />
                    </Animated.View>
                    <View style={styles.contentContainer}>
                        <CustomText variant='h1' style={styles.title}>
                            Events
                        </CustomText>
                        <CustomText numberOfLines={2} style={styles.description}>
                            From cultural festivals to local gigs, find out what's happening around you.
                        </CustomText>
                    </View>
                </View>

                {/* Onboarding 2 */}
                <View style={styles.pageContainer}>
                    <Animated.View style={[styles.imageContainer, { opacity: currentPage === 1 ? 1 : 0.5 }]}>
                        <SvgXml xml={onboardingImage2}
                            style={styles.logoStyle}
                            width={screenWidth * 0.53}
                            height={screenWidth * 0.72}
                        />
                    </Animated.View>
                    <View style={styles.contentContainer}>
                        <CustomText variant='h1' style={styles.title}>
                            Explore Latest News
                        </CustomText>
                        <CustomText numberOfLines={2} style={styles.description}>
                            Stay informed with real-time updates and in-depth reports on Indore's happenings.
                        </CustomText>
                    </View>
                </View>

                {/* Onboarding 3 */}
                <View style={styles.pageContainer}>
                    <Animated.View style={[styles.imageContainer, { opacity: currentPage === 2 ? 1 : 0.5 }]}>
                        <SvgXml xml={onboardingImage3}
                            style={styles.logoStyle}
                            width={screenWidth * 0.53}
                            height={screenWidth * 0.72}
                        />
                    </Animated.View>
                    <View style={styles.contentContainer}>
                        <CustomText variant='h1' style={styles.title}>
                            New and Nearby Shops
                        </CustomText>
                        <CustomText numberOfLines={2} style={styles.description}>
                            Explore Indore's vibrant marketplace with our guide to the newest and nearest shops.
                        </CustomText>
                    </View>
                </View>
            </Swiper>

            {/* Footer */}
            <CustomFooter
                dots={dots}
                currentPage={currentPage}
                handleNext={handleNext}
                handleSkip={handleSkip}
                bottom={bottom}
            />
        </Wrapper>
    );
};

export default Onboarding;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.Background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pageContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        width,
    },
    imageContainer: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        // marginTop: screenWidth * 0.15,
    },
    logoStyle: {
        resizeMode: 'contain',
        width: screenWidth * 0.53,
        height: screenWidth * 0.72,
    },
    contentContainer: {
        marginHorizontal: screenWidth * 0.05,
        marginTop: screenWidth * 0.30,
    },
    title: {
        color: Colors.Primary,
        textAlign: 'center',
        marginBottom: screenWidth * 0.05,
        fontFamily: Medium,
        fontSize: fontSize.h20,
    },
    description: {
        fontSize: fontSize.h15,
        color: Colors.White,
        textAlign: 'center',
        lineHeight: screenWidth * 0.055,
        fontFamily: Medium,
    },

});
