import React, { FC } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import { handleSvgIcon, padTwoDigits } from '@utils/globle';
import { Right } from '@assets/icons/svg';

interface Props {
  disabled?: boolean;
  count?: number;
  leftText?: string;
  subText?: string;
  rightText?: string;
  onPress?: () => void;
}

const CheckoutBar: FC<Props> = ({
  count = 0,
  disabled = false,
  leftText,
  subText,
  rightText = 'Checkout',
  onPress,
}) => {
  // Falls back to the item count used by the listing screen.
  const label =
    leftText ?? `${padTwoDigits(count)} Item${count > 1 ? 's' : ''} Added`;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={disabled ? undefined : onPress}
      style={[
        styles.container,
        !!subText && styles.containerTall,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.labelContainer}>
        <CustomText numberOfLines={1} style={styles.countText}>
          {label}
        </CustomText>
        {!!subText && (
          <CustomText numberOfLines={1} style={styles.subText}>
            {subText}
          </CustomText>
        )}
      </View>
      <View style={styles.checkoutContainer}>
        <CustomText style={styles.checkoutText}>{rightText}</CustomText>
        <SvgXml
          xml={handleSvgIcon({ iconColor: Colors.White, iconName: Right })}
          width={screenWidth * 0.045}
          height={screenWidth * 0.045}
        />
      </View>
    </TouchableOpacity>
  );
};

export default CheckoutBar;

const styles = StyleSheet.create({
  disabled: { opacity: 0.4 },
  container: {
    width: '100%',
    height: screenWidth * 0.12,
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: screenWidth * 0.04,
  },
  containerTall: {
    height: screenWidth * 0.16,
  },
  labelContainer: {
    flex: 1,
    marginRight: screenWidth * 0.03,
  },
  subText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    color: Colors.White,
  },
  countText: {
    fontSize: fontSize.h14,
    fontFamily: Medium,
    color: Colors.White,
  },
  checkoutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.02,
  },
  checkoutText: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
    color: Colors.White,
  },
});
