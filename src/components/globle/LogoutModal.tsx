import { clearSessionCart } from '@features/store';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import CustomText from './CustomText';
import CustomButton from './CustomButton';
import { resetAndNavigate } from '@utils/navigationUtils';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LogoutModal = ({ modalVisible, onPress }: any) => {
    const logout = async () => {
        await clearSessionCart();
        await AsyncStorage.removeItem('profile')
        await AsyncStorage.removeItem('access_token')
        await AsyncStorage.removeItem('display_name')
        await AsyncStorage.removeItem('emailId')
        await AsyncStorage.removeItem('mobile_number')
        await AsyncStorage.removeItem('isVendor')
        await AsyncStorage.removeItem('access_token');
        await resetAndNavigate('Login');
    }
    return (
        <Modal
            // @ts-ignore
            transparent={true}
            animationIn="slideInUp"
            animationOut="slideOutDown"
            isVisible={modalVisible}
            onRequestClose={onPress}
            onBackdropPress={onPress}
            onBackButtonPress={onPress}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <Image
                        source={require('@assets/images/logout.png')}
                        style={styles.logoStyle}
                    />
                    <CustomText style={styles.text}>
                        Are you sure you want to logout?
                    </CustomText>
                    <View style={styles.buttonContainer}>
                        <CustomButton
                            title='Close'
                            // @ts-ignore
                            style={[styles.button, styles.cancelButton]}
                            onPress={onPress}
                            textStyle={{
                                color: Colors.White,
                                fontSize: fontSize.h16,
                                fontFamily: Medium
                            }}
                        />
                        <CustomButton
                            title='Yes, Logout'
                            // @ts-ignore
                            style={[styles.button, styles.confirmButton]}
                            onPress={() => {
                                onPress();
                                logout()
                            }}
                            textStyle={{
                                fontSize: fontSize.h16,
                                fontFamily: Medium
                            }}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        // justifyContent: 'center',
        // alignItems: 'center',
        // width: screenWidth,
        // height: '100%',
        // alignSelf: 'center'
    },
    modalContent: {
        width: '92%',
        backgroundColor: '#202020',
        borderRadius: fontSize.h12,
        alignItems: 'center',
        padding: screenWidth * 0.06,
        alignSelf: 'center'
    },
    logoStyle: {
        width: screenWidth * 0.35,
        height: screenWidth * 0.4,
        resizeMode: 'contain',
        marginBottom: screenWidth * 0.03
    },
    text: {
        fontSize: fontSize.h18,
        fontFamily: Medium,
        color: Colors.White,
        marginTop: screenWidth * 0.08,
        textAlign: 'center'
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: screenWidth * 0.05,
    },
    button: {
        width: '48%',
        height: screenWidth * 0.10,
        borderRadius: 4
    },
    cancelButton: {
        backgroundColor: '#686868',
    },
    confirmButton: {
        backgroundColor: Colors.Primary,
    }
});

export default LogoutModal;
