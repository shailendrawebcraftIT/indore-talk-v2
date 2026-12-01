import React, { FC, memo, useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import CustomText from '@components/globle/CustomText';
import CustomButton from '@components/globle/CustomButton';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import { handleSvgIcon, padTwoDigits } from '@utils/globle';
import { isServiceItem } from '@features/slice/cartSlice';
import { Minus, Plus } from '@assets/icons/svg';

// Lines shown while the description is collapsed.
const DESCRIPTION_LINES = 2;

interface Props {
  disabled?: boolean;
  item: any;
  quantity?: number;
  onAdd?: (item: any) => void;
  onIncrement?: (item: any) => void;
  onDecrement?: (item: any) => void;
  onRemove?: (item: any) => void;
  onImagePress?: (image: string) => void;
}

const ProductCard: FC<Props> = memo(
  ({
    item,
    quantity = 0,
    onAdd,
    onIncrement,
    onDecrement,
    onRemove,
    onImagePress,
    disabled = false,
  }) => {
    // Kept inside the card so every product expands/collapses independently.
    const [isExpanded, setIsExpanded] = useState<boolean>(false);
    const [isLongDescription, setIsLongDescription] = useState<boolean>(false);
    const [isMeasured, setIsMeasured] = useState<boolean>(false);
    const [isImageFailed, setIsImageFailed] = useState<boolean>(false);
    const description = item?.description || '';
    // Services are a single choice - Add / Remove instead of quantity controls.
    const isService = isServiceItem(item);
    const isSelected = quantity > 0;

    useEffect(() => {
      setIsExpanded(false);
      setIsMeasured(false);
    }, [description]);

    useEffect(() => {
      setIsImageFailed(false);
    }, [item?.image]);

    // Measured on the unclamped copy of the text, so "More" is shown only when
    // the description really needs more than DESCRIPTION_LINES lines.
    const onDescriptionLayout = (event: any) => {
      const lines = event?.nativeEvent?.lines?.length || 0;
      setIsLongDescription(lines > DESCRIPTION_LINES);
      setIsMeasured(true);
    };

    return (
      <View style={styles.container}>
        <TouchableOpacity
          activeOpacity={0.7}
          disabled={!onImagePress || !item?.image || isImageFailed}
          accessibilityRole="button"
          accessibilityLabel={`View ${item?.name || 'item'} image fullscreen`}
          onPress={() => onImagePress?.(item.image)}
        >
          <Image
            source={
              item?.image && !isImageFailed
                ? { uri: item?.image }
                : require('@assets/images/business.png')
            }
            onError={() => setIsImageFailed(true)}
            style={styles.image}
          />
        </TouchableOpacity>
        <View style={styles.infoContainer}>
          <CustomText numberOfLines={1} style={styles.name}>
            {item?.name}
          </CustomText>
          {!!description && (
            <View>
              <Text
                numberOfLines={isExpanded ? undefined : DESCRIPTION_LINES}
                style={styles.description}
              >
                {description}
              </Text>
              {!isMeasured && (
                <View pointerEvents="none" style={styles.measureContainer}>
                  <Text
                    onTextLayout={onDescriptionLayout}
                    style={styles.description}
                  >
                    {description}
                  </Text>
                </View>
              )}
              {isLongDescription && (
                <Text
                  onPress={() => setIsExpanded(prev => !prev)}
                  style={styles.readMoreText}
                >
                  {isExpanded ? 'Less' : 'More'}
                </Text>
              )}
            </View>
          )}
          {!!item?.duration && (
            <CustomText style={styles.durationText}>
              {item?.duration_label}
            </CustomText>
          )}
          <View style={[styles.bottomRow, disabled && styles.disabled]}>
            <View style={styles.priceContainer}>
              {!!item?.actual_price && item?.actual_price !== item?.price && (
                <CustomText style={styles.actualPrice}>
                  {`₹${item?.actual_price}`}
                </CustomText>
              )}
              <CustomText style={styles.price}>{`₹${item?.price}`}</CustomText>
            </View>

            {isService ? (
              isSelected ? (
                <CustomButton
                  disabled={disabled}
                  title={'Remove'}
                  onPress={() => !disabled && onRemove && onRemove(item)}
                  style={styles.removeButton}
                  textStyle={styles.addButtonText}
                />
              ) : (
                <CustomButton
                  disabled={disabled}
                  title={'Add'}
                  onPress={() => !disabled && onAdd && onAdd(item)}
                  style={styles.addButton}
                  textStyle={styles.addButtonText}
                />
              )
            ) : quantity > 0 ? (
              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  disabled={disabled}
                  accessibilityState={{ disabled }}
                  activeOpacity={0.7}
                  onPress={() => !disabled && onDecrement && onDecrement(item)}
                  style={styles.quantityButton}
                >
                  <SvgXml
                    xml={handleSvgIcon({
                      iconColor: Colors.White,
                      iconName: Minus,
                    })}
                    width={screenWidth * 0.04}
                    height={screenWidth * 0.04}
                  />
                </TouchableOpacity>
                <CustomText style={styles.quantityText}>
                  {padTwoDigits(quantity)}
                </CustomText>
                <TouchableOpacity
                  disabled={disabled}
                  accessibilityState={{ disabled }}
                  activeOpacity={0.7}
                  onPress={() => !disabled && onIncrement && onIncrement(item)}
                  style={styles.quantityButton}
                >
                  <SvgXml
                    xml={handleSvgIcon({
                      iconColor: Colors.White,
                      iconName: Plus,
                    })}
                    width={screenWidth * 0.04}
                    height={screenWidth * 0.04}
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <CustomButton
                disabled={disabled}
                title="Add"
                onPress={() => !disabled && onAdd && onAdd(item)}
                style={styles.addButton}
                textStyle={styles.addButtonText}
              />
            )}
          </View>
        </View>
      </View>
    );
  },
);

export default ProductCard;

const styles = StyleSheet.create({
  disabled: { opacity: 0.4 },
  container: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    paddingVertical: screenWidth * 0.035,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_60,
  },
  image: {
    width: screenWidth * 0.2,
    height: screenWidth * 0.2,
    borderRadius: 4,
    resizeMode: 'cover',
    backgroundColor: Colors.Black_80,
  },
  infoContainer: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  description: {
    fontSize: fontSize.h11,
    fontFamily: Regular,
    color: Colors.Black_30,
    lineHeight: 18,
  },
  measureContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    opacity: 0,
    zIndex: -1,
  },
  readMoreText: {
    fontSize: fontSize.h11,
    fontFamily: Medium,
    color: Colors.Primary,
    marginTop: 2,
  },
  durationText: {
    fontSize: fontSize.h11,
    fontFamily: Medium,
    color: Colors.Black_30,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: screenWidth * 0.02,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.02,
  },
  actualPrice: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: Colors.Primary,
    textDecorationLine: 'line-through',
  },
  price: {
    fontSize: fontSize.h13,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.025,
  },
  quantityButton: {
    width: screenWidth * 0.07,
    height: screenWidth * 0.07,
    borderRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.Border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: Colors.White,
  },
  addButton: {
    width: screenWidth * 0.17,
    height: screenWidth * 0.065,
    backgroundColor: Colors.Primary,
  },

  removeButton: {
    width: screenWidth * 0.22,
    height: screenWidth * 0.07,
    borderColor: Colors.Border,
    borderWidth: 1,
  },
  addButtonText: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
  },
});
