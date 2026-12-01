import CustomIcon from '@components/globle/CustomIcon';
import { Colors } from '@constants/Colors';
import { fontSize, Medium } from '@constants/Scaling';
import React from 'react';
import { View, Text, StyleSheet, Platform, Image, Dimensions, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const CustomBottomTabBar = ({ state, descriptors, navigation }: { state?: any, descriptors?: any, navigation?: any }) => {
    const { bottom } = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingBottom: bottom }]}>
            {state.routes.map((route: any, index: number) => {
                const { options } = descriptors[route.key];
                const label = options.tabBarLabel !== undefined
                    ? options.tabBarLabel
                    : route.name;

                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                return (
                    <Pressable
                        key={index}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        accessibilityLabel={label}
                        onPress={onPress}
                        style={styles.tab}

                    >
                        {label === 'Explore' ?
                            <View style={styles.exploreIconContainer}>
                                <Image source={require('@assets/images/splash_logo.png')} style={styles.exploreIcon} />
                            </View>
                            :
                            <CustomIcon
                                name={label}
                                color={isFocused ? Colors.Primary : Colors.White}
                            />}
                        <Text style={[isFocused ? styles.activeLabel : styles.inactiveLabel, {
                            marginTop: label === 'Explore' ? 0 : screenWidth * 0.01,
                            marginBottom: label === 'Explore' ? screenWidth * 0.02 : 0
                        }]}>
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
        height: Platform.OS === 'ios' ? screenHeight * 0.115 : screenHeight * 0.08,
        backgroundColor: Colors.Background,

        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -2 },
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
    },
    exploreIconContainer: {
        backgroundColor: Colors.Background,
        borderRadius: 100,
        padding: screenWidth * 0.04,
        marginBottom: screenWidth * 0.02,
    },
    exploreIcon: {
        width: screenWidth * 0.08,
        height: screenWidth * 0.08,
        resizeMode: 'contain',
    },
    activeLabel: {
        fontSize: fontSize.h12,
        color: Colors.Primary,
        fontFamily: Medium
    },
    inactiveLabel: {
        fontSize: fontSize.h12,
        color: Colors.White,
        fontFamily: Medium
    },
});

export default CustomBottomTabBar;
