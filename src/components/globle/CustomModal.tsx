import React, { useState, useEffect } from 'react';
import {  Text, StyleSheet, Animated, Easing } from 'react-native';
import Modal from 'react-native-modal';

const CustomToast = ({
    isVisible,
    message,
    type = 'success', 
    onClose = () => { },
}: {
    isVisible: boolean,
    message: string,
    type?: 'success' | 'error' | 'warning',
    onClose?: () => void
}) => {
    const [fadeAnim] = useState(new Animated.Value(0)); 

    const showAnimation = () => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start();
    };

    const hideAnimation = () => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
        }).start(() => onClose());
    };

    useEffect(() => {
        if (isVisible) {
            showAnimation();
            const timer = setTimeout(() => hideAnimation(), 3000);
            return () => clearTimeout(timer);
        }
    }, [isVisible]);

    const getToastStyle = () => {
        switch (type) {
            case 'success':
                return styles.success;
            case 'error':
                return styles.error;
            case 'warning':
                return styles.warning;
            default:
                return styles.success;
        }
    };

    return (
        <Modal
            isVisible={isVisible}
            style={styles.modal}
            backdropOpacity={0}
            onBackdropPress={onClose}
        >
            <Animated.View style={[styles.toastContainer, getToastStyle(), { opacity: fadeAnim }]}>
                <Text style={styles.toastText}>{message}</Text>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modal: {
        justifyContent: 'flex-end',
        margin: 30,
    },
    toastContainer: {
        borderRadius: 4,
        padding: 10,
        alignItems: 'center',
    },
    toastText: {
        color: 'white',
        fontSize: 16,
    },
    success: {
        backgroundColor: 'green',
    },
    error: {
        backgroundColor: 'red',
    },
    warning: {
        backgroundColor: 'orange',
    },
});

export default CustomToast;
