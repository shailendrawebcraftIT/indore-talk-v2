import React, { FC, useRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, screenWidth, SemiBold } from '@constants/Scaling';

interface Props {
  modalVisible: boolean;
  onClose: () => void;
  onSelect: (source: 'camera' | 'gallery') => void;
  // Shown only when a picture is already selected.
  onRemove?: () => void;
}

const ImagePickerModal: FC<Props> = ({
  modalVisible,
  onClose,
  onSelect,
  onRemove,
}) => {
  // The picker must be launched only after the sheet is fully gone, otherwise
  // the native camera/gallery screen never gets presented.
  const pendingAction = useRef<(() => void) | null>(null);

  const closeWith = (action: () => void) => {
    pendingAction.current = action;
    onClose();
  };

  const onModalHide = () => {
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  };

  return (
    <Modal
      // @ts-ignore
      transparent={true}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      isVisible={modalVisible}
      onRequestClose={onClose}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      onModalHide={onModalHide}
      style={styles.modal}>
      <View style={styles.modalContent}>
        <CustomText style={styles.title}>Upload Picture</CustomText>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => closeWith(() => onSelect('camera'))}
          style={styles.option}>
          <CustomText style={styles.optionText}>Take a Photo</CustomText>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => closeWith(() => onSelect('gallery'))}
          style={styles.option}>
          <CustomText style={styles.optionText}>
            Choose from Gallery
          </CustomText>
        </TouchableOpacity>

        {!!onRemove && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => closeWith(() => onRemove())}
            style={styles.option}>
            <CustomText style={styles.removeText}>
              Remove Picture
            </CustomText>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onClose}
          style={[styles.option, styles.lastOption]}>
          <CustomText style={styles.cancelText}>Cancel</CustomText>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default ImagePickerModal;

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#202020',
    borderTopLeftRadius: fontSize.h20,
    borderTopRightRadius: fontSize.h20,
    paddingHorizontal: screenWidth * 0.06,
    paddingTop: screenWidth * 0.05,
    paddingBottom: screenWidth * 0.06,
  },
  title: {
    fontFamily: SemiBold,
    fontSize: fontSize.h18,
    marginBottom: screenWidth * 0.01,
  },
  option: {
    paddingVertical: screenWidth * 0.04,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_60,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionText: {
    fontFamily: Medium,
    fontSize: fontSize.h16,
  },
  removeText: {
    fontFamily: Medium,
    fontSize: fontSize.h16,
    color: Colors.Primary,
  },
  cancelText: {
    fontFamily: Medium,
    fontSize: fontSize.h16,
    color: Colors.Black_30,
    textAlign: 'center',
  },
});
