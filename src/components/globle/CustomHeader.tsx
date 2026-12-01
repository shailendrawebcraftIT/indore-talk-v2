import { StyleSheet, View, ViewStyle, TouchableOpacity } from 'react-native';
import React, { FC } from 'react';
import CustomText from './CustomText';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import { Colors } from '@constants/Colors';
import { Left } from '@assets/icons/svg';

interface Props {
  left?: boolean;
  right?: boolean;
  title?: string;
  right1?: boolean;
  right2?: boolean;
  rightIcon1?: string;
  rightIcon2?: string;
  leftIcon?: string;
  onBack?: () => void;
  onPressRight1?: () => void;
  onPressRight2?: () => void;
  style?: ViewStyle;
}

const CustomHeader: FC<Props> = ({
  left = false,
  right = false,
  right1 = false,
  right2 = false,
  leftIcon = Left,
  rightIcon1,
  rightIcon2,
  title = '',
  onBack,
  onPressRight1,
  onPressRight2,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftContainer}>
        {left ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onBack}
            style={styles.iconContainerLeft}>
            <SvgXml
              xml={handleSvgIcon({ iconColor: Colors.White, iconName: leftIcon })}
              width={screenWidth * 0.05}
              height={screenWidth * 0.05} />
          </TouchableOpacity>
        ) : <View style={styles.iconContainerLeft} />}
      </View>
      <View style={styles.titleContainer}>
        <CustomText numberOfLines={1} style={styles.title}>{title}</CustomText>
      </View>
      <View style={styles.rightContainer}>
        {right &&
          <View style={styles.rightIconsContainer}>
            {right1 &&
              <TouchableOpacity activeOpacity={0.7} onPress={onPressRight1} style={styles.iconContainerRight}>
                <SvgXml
                  xml={handleSvgIcon({ iconColor: Colors.White, iconName: rightIcon1 })}
                  width={screenWidth * 0.06}
                  height={screenWidth * 0.06} />
              </TouchableOpacity>
            }
            {right2 &&
              <TouchableOpacity activeOpacity={0.7} onPress={onPressRight2} style={[styles.iconContainerRight, { alignItems: 'flex-end' }]}>
                <SvgXml
                  xml={handleSvgIcon({ iconColor: Colors.White, iconName: rightIcon2 })}
                  width={screenWidth * 0.06}
                  height={screenWidth * 0.06}
                />
              </TouchableOpacity>

            }
          </View>
        }
      </View>
    </View>
  );
};

export default CustomHeader;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    height: screenWidth * 0.15,
    alignItems: 'center',
    paddingHorizontal: screenWidth * 0.03,
    justifyContent: 'space-between',
  },
  leftContainer: {
    width: '18%',
  },
  rightContainer: {
    width: '18%',
    alignItems: 'flex-end',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: fontSize.h18,
    fontFamily: SemiBold,
  },
  iconContainerLeft: {
    width: screenWidth * 0.16,
    height: screenWidth * 0.10,
    justifyContent: 'center',
  },
  rightIconsContainer: {
    flexDirection: 'row',
  },
  iconContainerRight: {
    width: screenWidth * 0.08,
    height: screenWidth * 0.10,
    justifyContent: 'center',
  },
});
