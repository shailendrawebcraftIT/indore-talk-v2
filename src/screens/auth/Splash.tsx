import { clearSessionCart } from '@features/store';
import React, { useEffect } from 'react';
import { syncVendorAccountStatus } from '@features/vendorAccountStatus';
import { Linking, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { replace, resetToLinkedDetail } from '@utils/navigationUtils';
import { screenWidth } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import Wrapper from '@components/globle/Wrapper';
import useStorage from '@utils/useStorage';
import { extractTypeAndIdLive, hasThirtyDaysPassed } from '@utils/globle';
import * as Animatable from 'react-native-animatable';
// @ts-ignore
import _ from 'lodash';
const Splash: React.FC = () => {
    const { bottom } = useSafeAreaInsets();
    const { token, loginDate, profile, loading } = useStorage();
    const userId = profile?.id;
    const loginType = profile?.social_provider?.login_type || 'mobile';

    function showData(loginDate: any) {
        if (hasThirtyDaysPassed(loginDate)) {
            replace('Onboarding', { screenName: 'Splash' });
        } else {
            replace('Login');
        }
    }
    useEffect(() => {
        if (loading) return;
        let active = true;
        const initialUrl = Linking.getInitialURL().catch(() => null);
        const statusReady = initialUrl.then(url => {
            if ((url && extractTypeAndIdLive(url).type) || !token || !userId) return;
            return syncVendorAccountStatus(userId, loginType).catch(() => {
                // Preserve the saved status and continue startup if the check fails.
            });
        });
        const timer = setTimeout(async () => {
            const url = await initialUrl;
            if (!active) return;
            const id = url?.match(/\/home\/explore\/([^/?#]+)/)?.[1];
            if (id) {
                resetToLinkedDetail('ExploreDetail', decodeURIComponent(id), !!token);
                return;
            }
            await statusReady;
            if (!active) return;
            if (url) {
                const { type, id: linkedId } = extractTypeAndIdLive(url);
                if (type === 'event' || type === 'listing') {
                    resetToLinkedDetail(type === 'event' ? 'EventDetail' : 'ListingDetail', linkedId, !!token);
                    return;
                }
            }
            if (token) {
                replace('BottomTab');
            } else {
                await clearSessionCart();
                if (!active) return;
                if (loginDate) {
                    showData(loginDate);
                    return;
                }
                return replace('Login');
            }
        }, 4000);

        return () => { active = false; clearTimeout(timer); };
    }, [token, loginDate, userId, loginType, loading]);



    return (
        <Wrapper style={styles.container}>
            <Animatable.Image
                source={require('@assets/images/splash_logo.png')}
                style={styles.logoStyle}
                animation="fadeIn"
                duration={1500}
            />
            <Animatable.View
                style={[styles.bottomContainer, { paddingBottom: bottom }]}
                animation="slideInUp"
                duration={1500}
            >
                <Animatable.Image
                    source={require('@assets/images/splash_center.png')}
                    style={styles.centerImgStyle}
                    animation="zoomIn"
                    duration={1500}
                />
                <Animatable.Image
                    source={require('@assets/images/splash_bottom.png')}
                    style={styles.bottomImgStyle}
                    animation="fadeInUpBig"
                    duration={1500}
                />
            </Animatable.View>
        </Wrapper>
    );
};

export default Splash;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.Background,
        alignItems: 'center',
    },
    logoStyle: {
        width: screenWidth * 0.46,
        height: screenWidth * 0.32,
        resizeMode: 'contain',
        marginTop: screenWidth * 0.60,
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
    },
    centerImgStyle: {
        width: screenWidth * 0.60,
        height: screenWidth * 0.25,
        resizeMode: 'contain',
        alignSelf: 'center',
        marginBottom:screenWidth*0.16
    },
    bottomImgStyle: {
        width: '100%',
        height: screenWidth * 0.385,
        resizeMode: 'contain',
        objectFit: 'fill'
    },
});
