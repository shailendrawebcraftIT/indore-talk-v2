import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth } from '@constants/Scaling';
import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import CustomText from './CustomText';
import CustomButton from './CustomButton';
import { resetAndNavigate } from '@utils/navigationUtils';
import Modal from 'react-native-modal';

const LoginModal = ({ modalVisible, onPress }: any) => {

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
                        source={require('@assets/images/splash_logo.png')}
                        style={styles.logoStyle}
                    />
                    <CustomText style={styles.text}>
                        Please login for better experience
                    </CustomText>
                    <CustomButton title='Login' style={styles.button} onPress={() => {
                        onPress();
                        resetAndNavigate('Login');
                    }} />
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        
    },
    modalContent: {
        width: '92%',
        backgroundColor: Colors.Black_80,
        borderRadius: fontSize.h12,
        alignItems: 'center',
        padding: screenWidth * 0.06,
        paddingVertical: screenWidth * 0.12,
        alignSelf: 'center'
    },
    closeButton: {
        top: 10,
        right: screenWidth * 0.05,
        position: 'absolute',
        alignSelf: 'flex-end',
        width: 35,
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.White,
        borderRadius: 3,
    },
    logoStyle: {
        width: screenWidth * 0.4,
        height: screenWidth * 0.3,
        resizeMode: 'contain',
    },
    text: {
        fontSize: fontSize.h14,
        fontFamily: Regular,
        color: Colors.Black_30,
        marginTop: screenWidth * 0.08,
        textAlign:'center'
    },
    button: {
        width: '100%',
        backgroundColor: Colors.Primary,
        height: screenWidth * 0.11,
        marginTop: screenWidth * 0.05,
    }
});

export default LoginModal;
