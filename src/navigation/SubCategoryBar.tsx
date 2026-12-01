import React from 'react';
import {
  createMaterialTopTabNavigator,
  MaterialTopTabNavigationOptions,
} from '@react-navigation/material-top-tabs';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, Regular, screenWidth } from '@constants/Scaling';
import { StyleSheet, Text, ViewStyle, TextStyle } from 'react-native';
import ListingCard from '@components/listing/ListingCard';
const Tab = createMaterialTopTabNavigator();

interface SubCategory {
  subCategory: any;
}

const SbuCategoryBar: React.FC<SubCategory> = ({ subCategory }) => {
  const screenOptions = ({ route }: { route: { name: string } }) => {
    const labelStyle = (focused: boolean) =>
      focused ? [styles.tabLabel, styles.tabLabelFocused] : styles.tabLabel;
    return {
      tabBarIndicatorStyle: { backgroundColor: 'transparent' },
      tabBarStyle: {
        backgroundColor: Colors.Background,
        height: '6%',
        marginTop: -screenWidth * 0.018,
      },
      tabBarItemStyle: {
        width: 'auto',
        marginLeft: screenWidth * 0.01,
      },

      sceneStyle: {
        backgroundColor: Colors.Background,
      },
      tabBarScrollEnabled: true,
      swipeEnabled: true,
      tabBarLabel: ({ focused }) => (
        <Text style={labelStyle(focused)}>{route?.name} </Text>
      ),
    } as MaterialTopTabNavigationOptions;
  };
  return (
    <Tab.Navigator
      screenOptions={screenOptions}
      // @ts-ignore
      lazy={true}
      optimizationsEnabled={true}
    >
      {subCategory?.map((sub: any) => (
        <Tab.Screen
          name={sub?.title}
          key={sub?.id}
          // @ts-ignore
          children={() => <ListingCard subCategory={sub} />}
        />
      ))}
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: fontSize.h11,
    textAlign: 'center',
    textTransform: 'capitalize',
    fontFamily: Regular,
    color: Colors.White,
    height: screenWidth * 0.07,
  } as TextStyle,
  tabLabelFocused: {
    color: Colors.Primary,
    fontSize: fontSize.h11,
    textAlign: 'center',
    textTransform: 'capitalize',
    fontFamily: Regular,
    height: screenWidth * 0.07,
  } as TextStyle,
  tabSubLabel: {
    fontSize: fontSize.h11,
    textAlign: 'center',
    textTransform: 'capitalize',
    fontFamily: Medium,
    color: Colors.White,
  } as TextStyle,
  tabSubLabelFocused: {
    color: Colors.Primary,
  } as TextStyle,
  scrollViewContent: {
    height: screenWidth * 0.12,
  } as ViewStyle,
  shimmerPlaceholder: {
    width: 100,
    alignSelf: 'center',
    height: screenWidth / 15,
    borderRadius: 4,
    marginLeft: 10,
  } as ViewStyle,
});

export default SbuCategoryBar;
