import { clearSessionCart } from '@features/store';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth } from '@constants/Scaling';
import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import CustomText from './CustomText';
import CustomButton from './CustomButton';
import { navigate, resetAndNavigate } from '@utils/navigationUtils';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useStorage from '@utils/useStorage';
import axiosInstance from '@features/apiConfig';
import Toast from 'react-native-toast-message';

const AccountDeleteModal = ({ modalVisible, onPress }: any) => {
    const { profile } = useStorage();


    const deleteAccount = async () => {
        try {
            const params = {
                login_type: profile?.social_provider?.login_type,
                user_id: profile?.id ?? 0,
            };

            const response = await axiosInstance.delete(`delete/user/${profile?.id}`, {
                data: params
            });

            if (response?.data.message == 'User soft deleted successfully.') {
                await clearSessionCart();
        await AsyncStorage.removeItem('profile')
                await AsyncStorage.removeItem('access_token')
                await AsyncStorage.removeItem('display_name')
                await AsyncStorage.removeItem('emailId')
                await AsyncStorage.removeItem('mobile_number')
                await resetAndNavigate('Login');
                Toast.show({
                    type: 'successToast',
                    props: { msg: 'User soft deleted successfully.' },

                });
            }
        } catch (error) {
            console.error('Error deleting account:', error);
            Toast.show({
                type: 'normalToast',
                props: { msg: 'Something went wrong. Try again later.' },
                // props: { msg: 'Your account has been soft deleted. You can reactivate it anytime!' }

            });
        }
    };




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
                        Are you sure you want to delete your account?
                    </CustomText>
                    <View style={styles.buttonContainer}>
                        <CustomButton
                            title='Cancel'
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
                            title='Yes, Delete'
                            // @ts-ignore
                            style={[styles.button, styles.confirmButton]}
                            onPress={() => {
                                onPress();
                                deleteAccount();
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
        height: screenWidth * 0.105,
        borderRadius: 4
    },
    cancelButton: {
        backgroundColor: '#686868',
    },
    confirmButton: {
        backgroundColor: Colors.Primary,
    }
});

export default AccountDeleteModal;
