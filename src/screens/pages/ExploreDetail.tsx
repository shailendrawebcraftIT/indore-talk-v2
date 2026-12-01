import { BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import React, { FC, useEffect, useState } from 'react';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import Wrapper from '@components/globle/Wrapper';
import ImageCard from '@components/explore/ImageCard';
import CustomHeader from '@components/globle/CustomHeader';
import VideoCard from '@components/explore/VideoCard';
import useStorage from '@utils/useStorage';
import { About } from '@assets/icons/svg';
import axiosInstance from '@features/apiConfig';
// @ts-ignore
import _ from 'lodash';
import YoutubeCard from '@components/explore/YoutubeCard';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import Toast from 'react-native-toast-message';
import { screenWidth } from '@constants/Scaling';
// Define proper TypeScript types
interface RouteParams {
    id: string;
    item?: any;
}


const ExploreDetail: FC = () => {
    // @ts-ignore
    const { params } = useRoute<{ params: RouteParams }>();
    const id = params?.id
    const navigation = useNavigation();
    const { profile, token } = useStorage();
    const goBackSafe = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.dispatch(CommonActions.reset({
                index: 0,
                routes: [token ? { name: 'BottomTab', params: { screen: 'Explore' } } : { name: 'Login' }],
            }));
        }
    };
    const [detailData, setDetailData] = useState<any>(params?.item);
    const [loading, setLoading] = useState<boolean>(true);
    const [loading1, setLoading1] = useState<boolean>(false)

    useEffect(() => {
        if (!params?.item) {
            setLoading1(true)
        }
    }, [params])
    useEffect(() => {
        const backAction = () => {
            goBackSafe();
            return true;
        };
        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

        return () => backHandler.remove();
    }, [navigation, token]);


    const fetchDetail = async (id: any) => {
        setLoading(true);
        const params = {
            id: id,
            user_id: profile?.id,
        };

        try {
            const response = await axiosInstance.post('explore/single', params);
            if (response?.data?.data) {
                if (!_.isEqual(response.data.data, detailData)) {
                    setDetailData(response.data.data);
                }
            }
            setLoading1(false);
            setLoading(false);
        } catch (error: any) {
            setLoading1(false);
            setLoading(false);
            // console.log(error.message || 'Failed to fetch details');
        } finally {
            setLoading(false);
            setLoading1(false);
        }
    };

    useEffect(() => {
        fetchDetail(id);
    }, [id, profile]);


    if (loading1) {
        return (
            <Wrapper>
                <CustomHeader title='Explore' left={true} onBack={goBackSafe} />
                <CustomSkeleton />
            </Wrapper>
        )
    }

    return (
        <Wrapper>
            <CustomHeader
                title='Explore'
                left={true}
                right={true}
                right2={true}
                rightIcon2={About}
                onBack={goBackSafe}
                onPressRight2={() => {
                    Toast.show({
                        type: 'successToast',
                        props: {
                            msg: 'Report have been sent successfully to admin'
                        }
                    })
                }}
            />
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom:screenWidth*0.08
                }}
            >
                <View style={styles.container}>
                    {
                        detailData?.videos ? (
                            <VideoCard
                                item={detailData}
                                pause={loading}
                                contentStatus={true}

                            />
                        ) : (
                            <>
                                {detailData?.videourl ?
                                    <YoutubeCard item={detailData} contentStatus={true} loading={loading} />
                                    :
                                    <ImageCard item={detailData} contentStatus={true} loading={loading} />
                                }
                            </>

                        )
                    }
                </View>
            </ScrollView>

        </Wrapper>
    );
};

export default ExploreDetail;

const styles = StyleSheet.create({
    scrollView: {
        paddingBottom: 50,
    },
    container: {
        width: '92%',
        alignSelf: 'center',
        height: '100%'
    },

});
