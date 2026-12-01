import React, { memo, useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { fontSize, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import { IMG_URL } from '@utils/urls';
import { navigate } from '@utils/navigationUtils';
import ContentCard from './ContentCard';
import CustomText from '@components/globle/CustomText';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Location } from '@assets/icons/svg';
import LinearGradient from 'react-native-linear-gradient';

interface NewsCardProps {
  item?: any;
}

const ImageCard: React.FC<NewsCardProps> = memo(({ item }) => {
  const [imageHeight, setImageHeight] = useState(screenWidth / 1.61);

  const handlePress = useCallback(() => {
    navigate('ListingDetail', { item: item, id: item?.id });
  }, [item]);

  const getImageSource = (imageUri: string) =>
    imageUri?.startsWith('/dummy/blank.jpg')
      ? `${IMG_URL}${imageUri}`
      : imageUri;

  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(item.created_at));

  const InfoRow = memo(({ icon, text, style, color }: any) => (
    <View style={styles.infoRow}>
      <SvgXml
        xml={handleSvgIcon({ iconColor: color, iconName: icon })}
        width={screenWidth * 0.05}
        height={screenWidth * 0.05}
      />
      <CustomText numberOfLines={1} style={style}>
        {text}
      </CustomText>
    </View>
  ));

  const onImageLoad = ({ nativeEvent }: any) => {
    const { width: originalWidth, height: originalHeight } = nativeEvent.source;
    const aspectRatio = originalWidth / originalHeight;
    setImageHeight(screenWidth / aspectRatio);
  };

  /* console.log(item, 'item'); */

  return (
    <Pressable onPress={handlePress} style={styles.container}>
      {item?.business_image && (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: getImageSource(item.business_image) }}
            style={[styles.imageStyle, { height: imageHeight }]}
            onLoad={onImageLoad}
          />
          <LinearGradient
            colors={[
              'rgba(0, 0, 0, 0.01)',
              'rgba(0, 0, 0, 0.4)',
              'rgba(0, 0, 0, 0.8)',
            ]}
            style={styles.gradientContainer}
          >
            <View style={styles.overlayContent}>
              <View>
                <CustomText style={styles.textStyle} numberOfLines={1}>
                  {item?.business_name}
                </CustomText>
                {item?.address && (
                  <View style={styles.addressContainer}>
                    <InfoRow
                      icon={Location}
                      color={Colors.Primary}
                      text={item?.address}
                      style={styles.dateStyle}
                    />
                  </View>
                )}
              </View>
            </View>
          </LinearGradient>
        </View>
      )}
      <ContentCard item={item} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.Border,
  },
  imageContainer: {
    width: '100%',
  },
  imageStyle: {
    width: '100%',
    resizeMode: 'cover',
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
});

export default ImageCard;
