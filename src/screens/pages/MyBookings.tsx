import React, {memo, useEffect, useState} from 'react';
import {
  BackHandler,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import {Colors} from '@constants/Colors';
import CustomText from '@components/globle/CustomText';
import {fontSize, Regular, screenWidth, SemiBold} from '@constants/Scaling';
import {goBack, navigate} from '@utils/navigationUtils';
import useStorage from '@utils/useStorage';
import axiosInstance from '@features/apiConfig';
import {handleSvgIcon} from '@utils/globle';
import {Location} from '@assets/icons/svg';
import {SvgXml} from 'react-native-svg';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import EmptyData from '@components/globle/EmptyData';
import LinearGradient from 'react-native-linear-gradient';
import {IMG_URL} from '@utils/urls';
//@ts-ignore
import _ from 'lodash';
import CustomSmallButton from '@components/ui/CustomSmallButton';

const MyBookings: React.FC = () => {
  const {profile, token} = useStorage();
  const [storeData, setStoreData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const backAction = () => {
      goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  const viewTicket = async () => {
    const params = {
      user_id: profile?.id,
      login_type: profile?.social_provider?.login_type,
    };

    setLoading(true);

    try {
      const response = await axiosInstance.post('event-bookings', params);
      if (response?.data?.status === 'success') {
        setStoreData(response?.data?.data);
      } else {
        setStoreData([]);
      }
    } catch (error: any) {
      setStoreData([]);
    } finally {
      // ✅ Always stop loader
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.id) {
      viewTicket();
    }
  }, [profile]);

  const EventHistoryCard = memo(({data}: {data: any}) => {
    const item = data?.event;
    const bannerImageObject = item?.bannerimage[0];
    const [imageHeight, setImageHeight] = useState(screenWidth / 1.61);

    const handlePress = () => {
      navigate('TicketHistory', {item: data});
    };

    const getImageSource = (imageUri: string) => {
      return imageUri?.startsWith('/dummy/blank.jpg')
        ? IMG_URL + imageUri
        : imageUri;
    };
    const date = _.isNil(item?.start_time)
      ? new Date()
      : new Date(item.start_time);
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
    };
    const formattedDate = new Intl.DateTimeFormat('en-GB', options).format(
      date,
    );

    const InfoRow = memo(({icon, text, style, color}: any) => (
      <View style={styles.infoRow}>
        <SvgXml
          xml={handleSvgIcon({iconColor: color, iconName: icon})}
          width={screenWidth * 0.05}
          height={screenWidth * 0.05}
        />
        <CustomText numberOfLines={1} style={style}>
          {text}
        </CustomText>
      </View>
    ));

    const onImageLoad = (event: any) => {
      const {width: originalWidth, height: originalHeight} =
        event.nativeEvent.source;
      const aspectRatio = originalWidth / originalHeight;
      const newHeight = screenWidth / aspectRatio;
      setImageHeight(newHeight);
    };

    return (
      <Pressable onPress={handlePress} style={styles.EventContainer}>
        {item?.bannerimage && (
          <View style={styles.imageContainer}>
            <Image
              source={{uri: getImageSource(bannerImageObject)}}
              style={[styles.imageStyle, {height: imageHeight}]}
              onLoad={onImageLoad}
            />
            <LinearGradient
              colors={[
                'rgba(0, 0, 0, 0.01)',
                'rgba(0, 0, 0, 0.4)',
                'rgba(0, 0, 0, 0.8)',
              ]}
              style={styles.gradientContainer}>
              <View style={styles.overlayContent}>
                <View style={styles.dateContainer}>
                  <CustomText style={styles.dateText}>
                    {formattedDate}
                  </CustomText>
                </View>
                <View>
                  <CustomText style={styles.textStyle} numberOfLines={1}>
                    {item?.heading}
                  </CustomText>
                  {item?.addressevent && (
                    <View style={styles.addressContainer}>
                      <InfoRow
                        icon={Location}
                        color={Colors.Primary}
                        text={item?.addressevent}
                        style={styles.dateStyle}
                      />
                    </View>
                  )}
                </View>
              </View>
            </LinearGradient>
          </View>
        )}
        <View style={styles.contentContainer}>
          <View style={styles.footerRow}>
            <View style={styles.iconContainer}>
              {/* <CustomShare item={item} type="events" /> */}
            </View>
            <CustomSmallButton title="View Ticket" onPress={handlePress} />
          </View>
        </View>
      </Pressable>
    );
  });

  return (
    <Wrapper>
      <CustomHeader title="My Bookings" left={true} onBack={goBack} />
      {loading ? (
        <CustomSkeleton />
      ) : (
        <FlatList
          data={storeData}
          renderItem={({item}: {item: Event}) => (
            <EventHistoryCard data={item} />
          )}
          keyExtractor={(item: any, index: any) => index.toString()}
          contentContainerStyle={{paddingBottom: screenWidth * 0.1}}
          ListEmptyComponent={() => !loading && <EmptyData />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Wrapper>
  );
};

export default MyBookings;

const styles = StyleSheet.create({
  // event
  EventContainer: {
    width: '92%',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.Border,
    marginBottom: 20,
    alignSelf: 'center',
  },
  imageContainer: {
    width: '100%',
  },

  imageStyle: {
    width: '100%',
    resizeMode: 'cover',
    objectFit: 'fill',
  },
  gradientContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
  },
  overlayContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.03,
    width: '100%',
    paddingHorizontal: screenWidth * 0.04,
    paddingBottom: screenWidth * 0.01,
  },
  dateContainer: {
    backgroundColor: '#F8F8FA',
    borderRadius: 12,
    width: screenWidth * 0.15,
    height: screenWidth * 0.07,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateText: {
    fontSize: fontSize.h12,
    color: Colors.Primary,
    fontFamily: SemiBold,
  },
  textStyle: {
    color: Colors.White,
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
    width: screenWidth / 1.6,
  },
  addressContainer: {
    width: '85%',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dateStyle: {
    color: Colors.White,
    fontSize: fontSize.h12,
    fontFamily: Regular,
  },

  contentContainer: {
    paddingHorizontal: screenWidth * 0.04,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingVertical: screenWidth * 0.03,
  },
  iconContainer: {
    flexDirection: 'row',
    gap: screenWidth * 0.04,
  },
  detailButton: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    flexDirection: 'row',
    height: screenWidth * 0.07,
    width: screenWidth * 0.25,
    gap: 6,
  },
  detailButtonText: {
    fontSize: fontSize.h12,
    fontFamily: SemiBold,
  },
});
