import { StatusBar, StyleSheet, ViewStyle } from 'react-native';
import React, { ReactNode } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@constants/Colors';

interface Props {
    children: ReactNode;
    style?: ViewStyle;
}

const Wrapper: React.FC<Props> = ({ children, style }) => {
    const {bottom} = useSafeAreaInsets()
    return (
        <SafeAreaView style={[styles.container, style]}>
            <StatusBar
                barStyle="light-content"
                backgroundColor={Colors.Background}
            />
            {children}
        </SafeAreaView>
    );
};

export default Wrapper;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.Background,
    },
});
