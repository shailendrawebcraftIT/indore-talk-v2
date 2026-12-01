import React, { FC, useEffect, useState } from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  BackHandler,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import { navigate } from '@utils/navigationUtils';
import CustomText from '@components/globle/CustomText';
import CustomLike from '@components/ui/CustomLike';
import CustomShare from '@components/ui/CustomShare';
import { SvgXml } from 'react-native-svg';
import {
  BookingIcon,
  Contact,
  Down,
  Facebook,
  Instagram,
  Location,
  LocationArrorw,
  OrderIcon,
  Star,
  Twitter,
  Up,
  Visible,
  Website,
  Whatsapp,
  Youtube,
} from '@assets/icons/svg';
import {
  handleSvgIcon,
  listingLikeCount,
  listingViewCount,
} from '@utils/globle';
import CustomRenderHtml from '@components/explore/RenderHtml';
import YoutubeCard from '@components/listing/YoutubeCard';
import {
  fontSize,
  Medium,
  SemiBold,
  screenWidth,
  Regular,
  Bold,
  screenHeight,
} from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import ReviewCard from '@components/listing/ReviewCard';
import MyImageZoomViewer from '@components/ui/ImageViewer';
import CustomButton from '@components/globle/CustomButton';
import useStorage from '@utils/useStorage';
import CustomReview from '@components/ui/CustomReview';
import LoginModal from '@components/globle/LoginModal';
import EmptyData from '@components/globle/EmptyData';
//@ts-ignore
import _ from 'lodash';
import axiosInstance from '@features/apiConfig';
import CustomViewCount from '@components/ui/CustomViewCount';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import ProductServiceSection from '@components/listing/ProductServiceSection';
import CheckoutBar from '@components/listing/CheckoutBar';
import useCart from '@utils/useCart';

interface RouteParams {
  id: string;
  [key: string]: any;
}

const CustomTitle = ({ name }: any) => {
  return <CustomText style={styles.customTitle}>{name}</CustomText>;
};

const ListingDetail: FC = () => {
  // @ts-ignore
  const { params } = useRoute<{ params: RouteParams }>();
  const id = params?.id;
  const [item, setItem] = useState<any>(params?.item);
  const isBusinessOpen = [1, '1', true].includes(item?.is_open);
  const [galleryType, setGalleryType] = useState<string>(
    item?.gallery_images ? 'Images' : item?.videos ? 'Videos' : 'Menu',
  );
  const [isVisibleAbout, setIsVisibleAbout] = useState<boolean>(false);
  const [isVisibleBranch, setIsVisibleBranch] = useState<boolean>(false);
  const [isVisibleGallery, setIsVisibleGallery] = useState<boolean>(false);
  const [isVisibleReview, setIsVisibleReview] = useState<boolean>(false);
  const [isImageViewer, setIsImageViewer] = useState<boolean>(false);
  const { token, profile } = useStorage();
  const navigation = useNavigation();
  const goBackSafe = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.dispatch(CommonActions.reset({
        index: 0,
        routes: [token ? { name: 'BottomTab', params: { screen: 'Listing' } } : { name: 'Login' }],
      }));
    }
  };
  const [reviewData, setReviewData] = useState<any>(
    item?.custmer_rating_review?.data,
  );
  const [reviewVisible, setReviewVisible] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
  const toggleLoginModal = () => {
    setLoginModalVisible(!loginModalVisible);
  };
  const {
    totalCount,
    getQuantity,
    addItem,
    incrementItem,
    decrementItem,
    selectService,
    selectedService,
    removeItem,
  } = useCart(item?.id);

  // Height taken by the floating checkout bar (footerContainer + buttonContainer),
  // reserved at the end of the scroll so the last card is never hidden behind it.
  const checkoutBarSpace =
    screenWidth * 0.16 +
    (screenHeight >= 700 ? screenWidth * 0.14 : screenWidth * 0.06);

  const handleCheckout = () => {
    if (!isBusinessOpen) return;
    if (!token) {
      toggleLoginModal();
      return;
    }
    navigate('Cart', { businessId: item?.id });
  };

  const [imageHeight, setImageHeight] = useState(screenWidth / 1.61);
  const onImageLoad = (event: any) => {
    const { width: originalWidth, height: originalHeight } =
      event.nativeEvent.source;
    const aspectRatio = originalWidth / originalHeight;
    const newHeight = screenWidth / aspectRatio;
    setImageHeight(newHeight);
  };

  useEffect(() => {
    const backAction = () => {
      goBackSafe();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [navigation, token]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!params?.item) {
      setLoading(true);
    }
  }, [params]);

  const toggleViewImage = () => {
    setIsImageViewer(!isImageViewer);
  };
  const toggleReview = () => {
    setReviewVisible(!reviewVisible);
  };

  const toggleVisibility = (
    setter: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
    setter(prev => !prev);
  };
  const fetchDetail = async (id: any) => {
    const params = {
      id: id,
      user_id: profile?.id,
    };

    try {
      const response = await axiosInstance.post('listing/single', params);
      // console.log(response?.data?.data, 'response');
      handleBusinessCounter('view');

      if (response?.data?.data) {
        if (!_.isEqual(response?.data?.data, item)) {
          setItem(response?.data?.data);
        }
      }

      const reviews = _.get(
        response,
        'data.data.custmer_rating_review.data',
        [],
      );
      if (reviews.length > 0) {
        setReviewData(reviews);
      }
      setLoading(false);
    } catch (error: any) {
      // console.log(error.message || 'Failed to fetch details');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetail(id);
    }
  }, [id, reviewVisible, profile]);

  const handleBusinessCounter = async (counter: string) => {
    const params = {
      business_list_id: item?.id,
      counter_type: counter,
    };
    const response = await axiosInstance.post(
      'listing/business-counter',
      params,
    );
  };

  const SocialIcons = ({ socialLinks }: any) => (
    <View style={styles.socialContainer}>
      {socialLinks?.facebook && (
        <SocialIcon
          icon={Facebook}
          url={socialLinks?.facebook}
          name="facebook"
        />
      )}
      {socialLinks?.instagram && (
        <SocialIcon
          icon={Instagram}
          url={socialLinks?.instagram}
          name="instagram"
        />
      )}
      {socialLinks?.whatsapp && (
        <SocialIcon
          icon={Whatsapp}
          url={`whatsapp://send?phone=91${socialLinks?.whatsapp}`}
          name="whatsapp"
        />
      )}
      {socialLinks?.twitter && (
        <SocialIcon icon={Twitter} url={socialLinks?.twitter} name="twitter" />
      )}
      {socialLinks?.youtube && (
        <SocialIcon icon={Youtube} url={socialLinks?.youtube} name="youtube" />
      )}
    </View>
  );

  const SocialIcon = ({
    icon,
    url,
    name,
  }: {
    icon: string;
    url: string;
    name: string;
  }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => {
        Linking.openURL(url);
        handleBusinessCounter(name);
      }}
    >
      <SvgXml
        xml={handleSvgIcon({ iconColor: Colors.White, iconName: icon })}
        width={screenWidth * 0.052}
        height={screenWidth * 0.052}
      />
    </TouchableOpacity>
  );

  const ActionButton = ({
    icon,
    label,
    onPress,
  }: {
    icon: string;
    label: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.actionButton}
    >
      <SvgXml
        xml={handleSvgIcon({ iconColor: Colors.White, iconName: icon })}
        width={screenWidth * 0.035}
        height={screenWidth * 0.035}
      />
      <CustomText style={styles.actionButtonText}>{label}</CustomText>
    </TouchableOpacity>
  );

  const AddressSection = ({
    address,
    locationUrl,
  }: {
    address: string;
    locationUrl: string;
  }) => (
    <View>
      <CustomTitle name="Address" />
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => Linking.openURL(locationUrl)}
        style={styles.addressContainer}
      >
        <View style={styles.locationIconContainer}>
          <SvgXml
            xml={handleSvgIcon({ iconColor: Colors.White, iconName: Location })}
            width={screenWidth * 0.045}
            height={screenWidth * 0.045}
          />
        </View>
        <CustomText style={styles.addressText}>{address}</CustomText>
      </TouchableOpacity>
    </View>
  );

  const OfferSection = ({ couponCode }: { couponCode: string }) => (
    <View>
      <CustomText
        style={{
          fontSize: fontSize.h14,
          fontFamily: Medium,
          color: Colors.Primary,
        }}
      >
        Offer
      </CustomText>
      <View style={styles.addressContainer}>
        <CustomText style={styles.addressText}>
          Up to 20% off Coupon Code:{' '}
          <Text style={styles.couponCode}>{couponCode}</Text>
        </CustomText>
      </View>
    </View>
  );

  const AboutSection = ({
    isVisible,
    toggleVisibility,
    description,
    operatingHours,
  }: {
    isVisible: boolean;
    toggleVisibility: () => void;
    description: string;
    operatingHours: any;
  }) => (
    <View style={{ marginBottom: screenWidth * 0.02 }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggleVisibility}
        style={styles.aboutContainer}
      >
        <CustomText style={styles.aboutTitle}>About</CustomText>
        <SvgXml
          xml={
            isVisible
              ? handleSvgIcon({ iconColor: Colors.White, iconName: Up })
              : handleSvgIcon({ iconColor: Colors.White, iconName: Down })
          }
          width={screenWidth * 0.04}
          height={screenWidth * 0.04}
        />
      </TouchableOpacity>
      {isVisible && (
        <View style={{ marginTop: screenWidth * 0.03 }}>
          <CustomRenderHtml source={description} />
          <View style={styles.operatingHoursContainer}>
            <CustomText style={styles.operatingHoursTitle}>
              Operating Hours
            </CustomText>
            {operatingHours?.map((ele: any, index: any) => (
              <View key={index} style={styles.operatingHourItem}>
                <CustomText style={styles.operatingHourText}>
                  {ele?.weekday}
                </CustomText>
                <CustomText style={styles.operatingHourText}>
                  {ele?.open_close === 'on'
                    ? 'Closed'
                    : `${ele?.open_time} ${ele?.open_am_pm} - ${ele?.end_time} ${ele?.end_am_pm}`}
                </CustomText>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );

  const BranchSection = ({
    isVisible,
    toggleVisibility,
    branches,
  }: {
    isVisible: boolean;
    toggleVisibility: () => void;
    branches: any;
  }) => (
    <View style={{ marginBottom: screenWidth * 0.02 }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggleVisibility}
        style={styles.aboutContainer}
      >
        <CustomText style={styles.aboutTitle}>Branch</CustomText>
        <SvgXml
          xml={
            isVisible
              ? handleSvgIcon({ iconColor: Colors.White, iconName: Up })
              : handleSvgIcon({ iconColor: Colors.White, iconName: Down })
          }
          width={screenWidth * 0.04}
          height={screenWidth * 0.04}
        />
      </TouchableOpacity>
      {isVisible && (
        <View style={styles.branchListContainer}>
          {branches.map((ele: any) => (
            <TouchableOpacity
              activeOpacity={0.7}
              key={ele?.branchname}
              onPress={() => Linking.openURL(ele?.branchurl)}
              style={styles.branchItem}
            >
              <CustomText numberOfLines={2} style={styles.branchText}>
                {ele?.branchname}
              </CustomText>
              <SvgXml
                xml={handleSvgIcon({
                  iconColor: Colors.Primary,
                  iconName: LocationArrorw,
                })}
                width={screenWidth * 0.035}
                height={screenWidth * 0.035}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const GallerySection = ({
    isVisible,
    toggleVisibility,
    galleryType,
    setGalleryType,
    images,
    videos,
    menu,
    setIsImageViewer,
  }: {
    isVisible: boolean;
    toggleVisibility: () => void;
    galleryType: string;
    setGalleryType: React.Dispatch<React.SetStateAction<string>>;
    images: any;
    videos: any;
    menu: any;
    isImageViewer: boolean;
    setIsImageViewer: any;
  }) => (
    <View style={{ marginBottom: screenWidth * 0.02 }}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggleVisibility}
        style={styles.aboutContainer}
      >
        <CustomText style={styles.aboutTitle}>Gallery</CustomText>
        <SvgXml
          xml={
            isVisible
              ? handleSvgIcon({ iconColor: Colors.White, iconName: Up })
              : handleSvgIcon({ iconColor: Colors.White, iconName: Down })
          }
          width={screenWidth * 0.04}
          height={screenWidth * 0.04}
        />
      </TouchableOpacity>
      {isVisible && (
        <>
          <View style={styles.galleryTypeContainer}>
            {images && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setGalleryType('Images')}
              >
                <CustomText
                  style={
                    galleryType === 'Images'
                      ? styles.selectedGalleryType
                      : styles.galleryType
                  }
                >
                  Images
                </CustomText>
              </TouchableOpacity>
            )}
            {videos && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setGalleryType('Videos')}
              >
                <CustomText
                  style={
                    galleryType === 'Videos'
                      ? styles.selectedGalleryType
                      : styles.galleryType
                  }
                >
                  Videos
                </CustomText>
              </TouchableOpacity>
            )}
            {menu && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setGalleryType('Menu')}
              >
                <CustomText
                  style={
                    galleryType === 'Menu'
                      ? styles.selectedGalleryType
                      : styles.galleryType
                  }
                >
                  Menu
                </CustomText>
              </TouchableOpacity>
            )}
          </View>
          {galleryType === 'Images' && images?.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imageGallery}
            >
              {images?.map((img: any, index: number) => (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setIsImageViewer(true);
                    setCurrentIndex(index);
                  }}
                  key={index}
                >
                  <Image source={{ uri: img }} style={styles.galleryImage} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
          {galleryType === 'Videos' && videos?.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.videoGallery}
            >
              {videos?.map((video: any, index: number) => (
                <YoutubeCard key={index} item={video} />
              ))}
            </ScrollView>
          )}
          {galleryType === 'Menu' && menu?.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.imageGallery}
            >
              {menu?.map((img: any, index: number) => (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setIsImageViewer(true);
                    setCurrentIndex(index);
                  }}
                  key={index}
                >
                  <Image source={{ uri: img }} style={styles.galleryImage} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </>
      )}
    </View>
  );

  const ReviewSection = ({
    isVisible,
    toggleVisibility,
    reviews,
  }: {
    isVisible: boolean;
    toggleVisibility: () => void;
    reviews: any;
  }) => (
    <View
      style={{
        marginBottom: screenWidth * 0.02,
        paddingBottom:
          Platform.OS === 'android' ? screenWidth * 0.025 : screenWidth * 0.015,
      }}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggleVisibility}
        style={styles.aboutContainer}
      >
        <CustomText style={styles.aboutTitle}>Customer Review</CustomText>
        <SvgXml
          xml={
            isVisible
              ? handleSvgIcon({ iconColor: Colors.White, iconName: Up })
              : handleSvgIcon({ iconColor: Colors.White, iconName: Down })
          }
          width={screenWidth * 0.04}
          height={screenWidth * 0.04}
        />
      </TouchableOpacity>
      {isVisible && (
        <View style={{ marginTop: screenWidth * 0.02 }}>
          <CustomButton
            onPress={() => {
              if (token) {
                toggleReview();
              } else {
                toggleLoginModal();
              }
            }}
            title="Add Review"
            style={{
              width: '100%',
              backgroundColor: Colors.Primary,
              height: screenWidth * 0.1,
              marginVertical: screenWidth * 0.025,
            }}
          />
          {reviews?.map((review: any) => (
            <ReviewCard item={review} />
          ))}
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <Wrapper>
        <CustomHeader title={item?.business_name} left={true} onBack={goBackSafe} />
        <CustomSkeleton />
      </Wrapper>
    );
  }
  if (!item) {
    return (
      <Wrapper>
        <CustomHeader title={item?.business_name} left={true} onBack={goBackSafe} />
        <EmptyData />
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <CustomHeader title={item?.business_name} left={true} onBack={goBackSafe} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          totalCount > 0 ? { paddingBottom: checkoutBarSpace } : undefined
        }
      >
        <View
          style={{
            width: '92%',
            alignSelf: 'center',
          }}
        >
          <Image
            source={{ uri: item?.business_image }}
            style={[styles.imageStyle, { height: imageHeight }]}
            onLoad={onImageLoad}
          />
        </View>
        <View style={styles.infoContainer}>
          <CustomText style={styles.businessName}>
            {item?.business_name}
          </CustomText>

          <View style={styles.detailsContainer}>
            <View style={styles.interactionContainer}>
              <CustomLike item={item} defaultCount={listingLikeCount} />
              <CustomShare item={item} type="listing-home/business" />
              <CustomViewCount
                count={item?.views_count}
                defaultCount={listingViewCount}
              />
            </View>
            {item?.avgRating && (
              <View style={styles.ratingContainer}>
                <CustomText style={styles.ratingText}>
                  {item?.avgRating?.slice(0, 3)}
                </CustomText>
                <SvgXml
                  xml={handleSvgIcon({
                    iconColor: Colors.Yellow,
                    iconName: Star,
                  })}
                  width={screenWidth * 0.05}
                  height={screenWidth * 0.05}
                />
              </View>
            )}
          </View>

          <View style={styles.detailsContainer}>
            <View style={{ flexDirection: 'row', gap: screenWidth * 0.03 }}>
              {item?.contact_details && (
                <ActionButton
                  icon={Contact}
                  label="Call"
                  onPress={() => {
                    Linking.openURL(`tel:${item?.contact_details}`);
                    handleBusinessCounter('call');
                  }}
                />
              )}
              {item?.website && (
                <ActionButton
                  icon={Website}
                  label="Website"
                  onPress={() => {
                    handleBusinessCounter('website');
                    Linking.openURL(item?.website);
                  }}
                />
              )}
            </View>
            <SocialIcons socialLinks={item} />
          </View>

          <AddressSection
            address={item?.address}
            locationUrl={item?.location_url}
          />

          {/* <ActionButton icon={Contact} label="Call" onPress={() => {
            Linking.openURL(`tel:${item?.contact_details}`)
            handleBusinessCounter('call')
          }}
          /> */}
          {item?.booking_url && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                Linking.openURL(item?.booking_url);
                handleBusinessCounter('boooking');
              }}
              style={[
                styles.locationIconContainer,
                {
                  width: '100%',
                  height: screenWidth * 0.09,
                  flexDirection: 'row',
                  gap: screenWidth * 0.02,
                  marginVertical: screenWidth * 0.025,
                },
              ]}
            >
              <SvgXml
                xml={handleSvgIcon({
                  iconColor: Colors.White,
                  iconName: BookingIcon,
                })}
                width={screenWidth * 0.06}
                height={screenWidth * 0.06}
              />
              <Text
                style={[
                  styles.addressText,
                  {
                    fontSize: fontSize.h14,
                    fontFamily: Medium,
                    color: Colors.White,
                  },
                ]}
              >
                Booking
              </Text>
            </TouchableOpacity>
          )}
          {item?.order_url && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                Linking.openURL(item?.order_url);
                handleBusinessCounter('order');
              }}
              style={[
                styles.locationIconContainer,
                {
                  width: '100%',
                  height: screenWidth * 0.09,
                  flexDirection: 'row',
                  gap: screenWidth * 0.02,
                  marginVertical: screenWidth * 0.025,
                },
              ]}
            >
              <SvgXml
                xml={handleSvgIcon({
                  iconColor: Colors.White,
                  iconName: OrderIcon,
                })}
                width={screenWidth * 0.05}
                height={screenWidth * 0.05}
              />
              <Text
                style={[
                  styles.addressText,
                  {
                    fontSize: fontSize.h14,
                    fontFamily: Medium,
                    color: Colors.White,
                  },
                ]}
              >
                Order
              </Text>
            </TouchableOpacity>
          )}
          {item?.coupon_code && <OfferSection couponCode={item?.coupon_code} />}

          <AboutSection
            isVisible={isVisibleAbout}
            toggleVisibility={() => toggleVisibility(setIsVisibleAbout)}
            description={item?.description}
            operatingHours={item?.operating_hours}
          />

          {item?.branch?.length > 1 && (
            <BranchSection
              isVisible={isVisibleBranch}
              toggleVisibility={() => toggleVisibility(setIsVisibleBranch)}
              branches={item?.branch}
            />
          )}

          <GallerySection
            isVisible={isVisibleGallery}
            toggleVisibility={() => toggleVisibility(setIsVisibleGallery)}
            galleryType={galleryType}
            setGalleryType={setGalleryType}
            images={item?.gallery_images}
            videos={item?.videos}
            setIsImageViewer={setIsImageViewer}
            isImageViewer={isImageViewer}
            menu={item?.menus_image}
          />

          <ReviewSection
            isVisible={isVisibleReview}
            toggleVisibility={() => toggleVisibility(setIsVisibleReview)}
            reviews={reviewData}
          />

          <ProductServiceSection
            disabled={!isBusinessOpen}
            businessId={id}
            getQuantity={getQuantity}
            onAdd={addItem}
            onIncrement={incrementItem}
            onDecrement={decrementItem}
            onSelectService={selectService}
            onRemove={removeItem}
          />
        </View>
      </ScrollView>

      {totalCount > 0 && (
        <View style={styles.footerContainer}>
          <View style={styles.buttonContainer}>
            <CheckoutBar
              disabled={!isBusinessOpen}
              rightText={isBusinessOpen ? 'Checkout' : 'Closed'}
              count={totalCount}
              leftText={selectedService?.item?.name}
              subText={
                selectedService?.item?.duration_label
                  ? `Duration: ${selectedService?.item?.duration_label}`
                  : undefined
              }
              onPress={handleCheckout}
            />
          </View>
        </View>
      )}

      {/* <View style={styles.footerContainer}>
        <View style={styles.buttonContainer}>
          <CustomButton
            onPress={() => {
              if (token) {
                toggleReview();
              } else {
                toggleLoginModal();
              }
            }}
            title="Add Review"
            style={{
              width: '100%',
              backgroundColor: Colors.Primary,
              height: screenWidth * 0.1,
            }}
          />
        </View>
      </View> */}
      {isImageViewer && (
        <MyImageZoomViewer
          isVisible={isImageViewer}
          toggleViewImage={toggleViewImage}
          images={item?.gallery_images}
          currentIndex={currentIndex}
        />
      )}
      {reviewVisible && (
        <CustomReview
          visible={reviewVisible}
          onClose={toggleReview}
          item={item}
        />
      )}

      {loginModalVisible && (
        <LoginModal
          modalVisible={loginModalVisible}
          onPress={toggleLoginModal}
        />
      )}
    </Wrapper>
  );
};

// Styles
const styles = StyleSheet.create({
  imageStyle: {
    width: '100%',
    resizeMode: 'cover',
    objectFit: 'fill',
    borderRadius: 4,
    maxHeight: screenWidth,
  },
  infoContainer: {
    width: '92%',
    alignSelf: 'center',
    marginVertical: screenWidth * 0.04,
  },
  businessName: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    textTransform: 'capitalize',
    color: Colors.White,
    lineHeight: 25,
  },
  customTitle: {
    fontSize: fontSize.h14,
    fontFamily: Medium,
    color: Colors.Primary,
    lineHeight: 30,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_30,
    paddingBottom: screenWidth * 0.01,
  },
  detailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: screenWidth * 0.02,
  },
  interactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.06,
  },
  viewsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  viewsText: {
    color: Colors.White,
    fontSize: fontSize.h12,
    fontFamily: Medium,
  },
  ratingContainer: {
    borderRadius: 4,
    backgroundColor: Colors.Black_80,
    flexDirection: 'row',
    gap: 2,
    width: screenWidth * 0.12,
    height: screenWidth * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: fontSize.h12,
    fontFamily: SemiBold,
    paddingTop: 2,
  },
  actionButton: {
    paddingHorizontal: screenWidth * 0.02,
    borderRadius: 5,
    backgroundColor: Colors.Primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: screenWidth * 0.055,
  },
  actionButtonText: {
    fontSize: fontSize.h10,
    fontFamily: Medium,
  },
  socialContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  addressContainer: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    marginVertical: screenWidth * 0.025,
    alignItems: 'center',
  },
  locationIconContainer: {
    width: screenWidth * 0.06,
    height: screenWidth * 0.06,
    backgroundColor: Colors.Primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
  },
  addressText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    maxWidth: '88%',
  },
  aboutContainer: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_30,
    paddingTop: screenWidth * 0.02,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aboutTitle: {
    fontSize: fontSize.h14,
    fontFamily: Medium,
    color: Colors.Primary,
    lineHeight: 30,
  },
  operatingHoursContainer: {
    marginVertical: screenWidth * 0.04,
  },
  operatingHoursTitle: {
    fontSize: fontSize.h12,
    fontFamily: Bold,
    marginBottom: screenWidth * 0.04,
  },
  operatingHourItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '70%',
    marginBottom: screenWidth * 0.015,
    gap: 5,
  },
  operatingHourText: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    width: '50%',
  },
  branchListContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: screenWidth * 0.04,
    gap: screenWidth * 0.04,
    width: '100%',
    flexWrap: 'wrap',
  },
  branchItem: {
    paddingHorizontal: screenWidth * 0.05,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.Border,
    paddingVertical: screenWidth * 0.01,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: screenWidth * 0.04,
  },
  branchText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    lineHeight: 20,
    maxWidth: '90%',
  },
  galleryTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: screenWidth * 0.04,
    gap: screenWidth * 0.1,
    width: '100%',
    flexWrap: 'wrap',
  },
  galleryType: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    color: Colors.White,
  },
  selectedGalleryType: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    color: Colors.Primary,
  },
  imageGallery: {
    gap: screenWidth * 0.04,
    marginVertical: screenWidth * 0.03,
  },
  galleryImage: {
    width: screenWidth * 0.3,
    height: screenWidth * 0.3,
    resizeMode: 'contain',
    borderRadius: 4,
    objectFit: 'fill',
  },
  videoGallery: {
    gap: 20,
    marginVertical: screenWidth * 0.03,
  },
  toggleButton: {
    padding: 10,
  },
  couponCode: {
    color: Colors.Primary,
  },

  footerContainer: {
    position: 'absolute',
    width: '100%',
    alignSelf: 'center',
    bottom: 0,
    backgroundColor: Colors.Background,
  },
  buttonContainer: {
    marginVertical: screenWidth * 0.04,
    width: '92%',
    alignSelf: 'center',
    marginBottom: screenHeight >= 700 ? screenWidth * 0.14 : screenWidth * 0.06,
  },
});

export default ListingDetail;
