import React from 'react';
import {
  createMaterialTopTabNavigator,
  MaterialTopTabNavigationOptions,
} from '@react-navigation/material-top-tabs';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Regular,
  screenHeight,
  screenWidth,
} from '@constants/Scaling';
import { SvgXml } from 'react-native-svg';
import { StyleSheet, Text, View } from 'react-native';
import PostCard from '@components/explore/PostCard';

const Tab = createMaterialTopTabNavigator();

const CategoryBar: React.FC = ({ mainCategory, categories }: any) => {
  const screenOptions = ({ route }: { route: { name: string } }) => {
    const labelStyle = (focused: boolean) =>
      focused ? [styles.tabLabel, styles.tabLabelFocused] : styles.tabLabel;

    const iconStyle = (focused: boolean) => {
      const iconColor = focused ? Colors.Primary : Colors.White;
      const category = categories?.find(
        (cat: any) => cat?.title === route?.name,
      );
      const coloredIcon = category?.icon
        ? category?.icon
            .replace(/fill="[^"]*"/g, `fill="${iconColor}"`)
            .replace(/stroke="[^"]*"/g, `stroke="${iconColor}"`)
        : null;

      return coloredIcon;
    };

    return {
      tabBarIndicatorStyle: { backgroundColor: Colors.Background },
      tabBarStyle: {
        backgroundColor: 'transparent',
        height: screenHeight > 800 ? '12.5%' : '14%',
      },
      tabBarItemStyle: {
        width: screenWidth * 0.215,
        maxWidth: 'auto',
        gap: 10,
      },

      tabBarScrollEnabled: true,
      swipeEnabled: true,
      sceneStyle: {
        backgroundColor: Colors.Background,
      },
      tabBarLabel: ({ focused }) => (
        <Text numberOfLines={2} style={labelStyle(focused)}>
          {route?.name?.trim()}
        </Text>
      ),
      tabBarIcon: ({ focused }) => (
        <SvgXml
          xml={iconStyle(focused)}
          width={screenWidth * 0.075}
          height={screenWidth * 0.075}
          style={{ padding: 0, marginLeft: -2 }}
        />
      ),
    } as MaterialTopTabNavigationOptions;
  };

  return (
    <View style={{ height: '100%' }}>
      <Tab.Navigator
        screenOptions={screenOptions}
        // @ts-ignore
        lazy={true}
        optimizationsEnabled={true}
      >
        {categories?.map((category: any) => (
          <Tab.Screen
            name={category?.title}
            key={category?.id}
            children={() => (
              <PostCard category={category} mainCategory={mainCategory} />
            )}
          />
        ))}
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: fontSize.h11,
    textAlign: 'center',
    textTransform: 'capitalize',
    fontFamily: Regular,
    color: Colors.White,
    height: screenWidth * 0.1,
  },
  tabLabelFocused: {
    color: Colors.Primary,
  },
});

export default CategoryBar;
