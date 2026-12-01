import CustomIcon from '@components/globle/CustomIcon';
import {Colors} from '@constants/Colors';
import {fontSize, Medium} from '@constants/Scaling';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Image,
  Dimensions,
  Pressable,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
// @ts-ignore
import _ from 'lodash';
import {SvgXml} from 'react-native-svg';
import {handleSvgIcon} from '@utils/globle';
import {ExploreLogo} from '@assets/svg';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const BottomNav = ({
  state,
  descriptors,
  navigation,
}: {
  state?: any;
  descriptors?: any;
  navigation?: any;
}) => {
  const {bottom} = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.container,
        {
          bottom: Platform.OS == 'android' ? (bottom == 24 ? 0 : bottom) : 0,
          paddingBottom:
            Platform.OS == 'ios'
              ? screenWidth * 0.05
              : bottom == 24
              ? screenWidth * 0.04
              : 0,
          height:
            Platform.OS === 'ios'
              ? screenHeight * 0.105
              : bottom == 24
              ? screenHeight * 0.09
              : screenHeight * 0.08,
        },
      ]}>
      {state?.routes?.map((route: any, index: number) => {
        const {options} = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined ? options.tabBarLabel : route.name;

        const isFocused = state.index === index;
        const payload: any =
          index == 1 ? '3' : index == 2 ? '1' : index == 3 && '2';
        const onPress = async () => {
          /* console.log('object=====>>>',route.name) */
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route?.name);
          }
        };

        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityState={isFocused ? {selected: true} : {}}
            accessibilityLabel={label}
            onPress={onPress}
            style={styles.tab}>
            {label === 'Explore' ? (
              <SvgXml xml={handleSvgIcon({iconName: ExploreLogo})} />
            ) : (
              <CustomIcon
                name={label}
                color={isFocused ? Colors.Primary : Colors.White}
              />
            )}
            <Text
              style={[
                isFocused ? styles.activeLabel : styles.inactiveLabel,
                {
                  marginTop:
                    label === 'Explore'
                      ? -screenWidth * 0.04
                      : screenWidth * 0.01,
                  marginBottom: label === 'Explore' ? screenWidth * 0.05 : 0,
                },
              ]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: Colors.Background,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: -2},
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tab: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  exploreIconContainer: {
    backgroundColor: Colors.Background,
    borderRadius: 100,
    padding: screenWidth * 0.03,
    marginBottom: screenWidth * 0.02,
  },
  exploreIcon: {
    width: screenWidth * 0.12,
    height: screenWidth * 0.12,
    resizeMode: 'contain',
  },
  activeLabel: {
    fontSize: fontSize.h12,
    color: Colors.Primary,
    fontFamily: Medium,
  },
  inactiveLabel: {
    fontSize: fontSize.h12,
    color: Colors.White,
    fontFamily: Medium,
  },
});

export default BottomNav;
