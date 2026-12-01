import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth } from '@constants/Scaling';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CustomToastMessageProps {
  type: 'successToast' | 'warningToast' | 'normalToast';
  msg: string;
}

const CustomToastMessage: React.FC<CustomToastMessageProps> = ({
  type,
  msg,
}) => {
  const bgColor = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(100)).current;

  let backgroundColor: string = Colors.Black_80;
  let textColor: string = Colors.White;
  const { bottom } = useSafeAreaInsets();

  switch (type) {
    case 'warningToast':
      backgroundColor = '#d49e00';
      textColor = Colors.White;
      break;
    case 'successToast':
      backgroundColor = '#4CAF50';
      textColor = Colors.White;
      break;
    case 'normalToast':
    default:
      backgroundColor = '#F44336';
      textColor = Colors.White;
      break;
  }

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          backgroundColor: backgroundColor,
          marginBottom:bottom+10
        },
      ]}
    >
      <Text style={[styles.toastText, { color: textColor }]}>{msg}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    left: 0,
    right: 0,
    padding: screenWidth * 0.04,
    elevation: 5,
    zIndex: 9999,
    marginHorizontal: screenWidth * 0.04,
    borderRadius: 10,
    width:'92%'
  },
  toastText: {
    fontSize: fontSize.h15,
    fontFamily: Regular,
  },
});

export default CustomToastMessage;
