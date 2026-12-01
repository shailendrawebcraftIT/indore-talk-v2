import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { openTicketAfterPayment } from '@utils/navigationUtils';
import Modal from 'react-native-modal';
import CustomText from '@components/globle/CustomText';
import CustomButton from '@components/globle/CustomButton';
import { SvgXml } from 'react-native-svg';
import { Success, Failure } from '@assets/svg';

const PaymentModal = ({ modalVisible, onPress, isSuccess, item, eventDate }: any) => {
    const pendingTicket = useRef(false);
    useEffect(() => {
        if (!modalVisible || isSuccess !== false) return;
        const timeout = setTimeout(() => {
            onPress();
        }, 5000);
        return () => clearTimeout(timeout);
    }, [modalVisible, isSuccess, onPress]);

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
            onModalHide={() => {
                if (pendingTicket.current) {
                    pendingTicket.current = false;
                    openTicketAfterPayment(item, eventDate);
                }
            }}
        >
            <View style={styles.modalOverlay}>
                {/* <TouchableOpacity activeOpacity={0.7}
                    onPress={onPress}
                    style={styles.closeButton}
                >
                    <SvgXml
                        xml={handleSvgIcon({ iconColor: Colors.White, iconName: Close })}
                        width={screenWidth * 0.06}
                        height={screenWidth * 0.06}
                    />
                </TouchableOpacity> */}
                <View style={styles.modalContent}>
                    <SvgXml
                        xml={isSuccess ? Success : Failure}
                        width={screenWidth * 0.40}
                        height={screenWidth * 0.40}
                    />
                    <View style={{
                        alignItems: 'center',
                        marginTop: screenWidth * 0.04
                    }}>
                        <CustomText style={styles.text}>
                            {Success ? 'Payment Successful' : 'Payment Failed'}
                        </CustomText>
                        <CustomText style={styles.message}>
                            {(Success ? 'You can view your ticket in the "More" section under the "My Booking" tab.' : 'Wait for  few seconds we will redirect to previous screen')}
                        </CustomText>
                    </View>
                    {isSuccess && (
                        <CustomButton title='View Ticket' textStyle={{ fontFamily: SemiBold, fontSize: fontSize.h16 }} style={styles.button} onPress={() => {
                            if (pendingTicket.current) return;
                            pendingTicket.current = true;
                            onPress()
                        }} />
                    )
                        // : (
                        //     <CustomButton title='Retry' textStyle={{ fontFamily: SemiBold, fontSize: fontSize.h16 }} style={styles.button} onPress={onPress} />
                        // )
                    }
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        // backgroundColor: 'rgba(0, 0, 0, 0.3)',
        // justifyContent: 'center',
        // alignItems: 'center',
        // width: screenWidth,
        // height: '100%',
        // alignSelf: 'center'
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
    text: {
        fontSize: fontSize.h18,
        fontFamily: SemiBold,
        color: Colors.White,
    },
    message: {
        fontSize: fontSize.h12,
        fontFamily: Regular,
        color: Colors.Grey,
        textAlign: 'center',
        marginVertical: screenWidth * 0.03,
    },
    button: {
        width: '100%',
        backgroundColor: Colors.Primary,
        height: screenWidth * 0.10,
        borderRadius: 4
    }
});

export default PaymentModal;
