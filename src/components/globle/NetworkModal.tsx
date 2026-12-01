import {Colors} from '@constants/Colors';
import {Bold, fontSize, Regular, screenWidth} from '@constants/Scaling';
import React from 'react';
import {Modal, View, Text, StyleSheet, TouchableOpacity} from 'react-native';

interface NetworkModalProps {
  visible: boolean;
}

const NetworkModal: React.FC<NetworkModalProps> = ({visible}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.container}>
            
          <Text style={styles.title}>No Internet Connection</Text>
          <Text style={styles.message}>
            Please check your internet connection and try again.
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(27, 25, 25, 0.3)',
  },
  container: {
    backgroundColor: '#202020',
    padding: screenWidth * 0.08,
    borderTopLeftRadius: screenWidth * 0.06,
    borderTopRightRadius: screenWidth * 0.06,
    alignItems: 'center',
    paddingBottom: screenWidth * 0.15,
    marginBottom: -screenWidth * 0.06,
  },
  title: {
    fontSize: fontSize.h22,
    fontFamily: Bold,
    marginBottom: screenWidth*0.03,
    color: Colors.Primary,
  },
  message: {
    fontSize: fontSize.h16,
    fontFamily: Regular,
    marginBottom: screenWidth*0.05,
    color: Colors.White,
    textAlign: 'center',
  },

});

export default NetworkModal;
