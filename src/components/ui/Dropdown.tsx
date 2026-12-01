import { Down } from '@assets/icons/svg';
import { Colors } from '@constants/Colors';
import { fontSize, Medium, Regular, screenWidth } from '@constants/Scaling';
import { handleSvgIcon } from '@utils/globle';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import Modal from 'react-native-modal';

const CustomDropdown = ({
  items,
  onSelect,
  placeholder,
  label,
  value,
}: any) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(value || null);

  React.useEffect(() => {
    if (value !== undefined) {
      setSelectedItem(value);
    }
  }, [value]);

  const openModal = () => setModalVisible(true);
  const closeModal = () => setModalVisible(false);

  const handleSelect = (item: any) => {
    setSelectedItem(item);
    onSelect(item);
    closeModal();
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity onPress={() => handleSelect(item)} style={styles.item}>
      <View style={styles.radioContainer}>
        <Text style={styles.itemText}>{item}</Text>
        <View
          style={[
            styles.radioCircle,
            selectedItem === item && styles.selectedRadio,
          ]}
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity onPress={openModal} style={styles.dropdown}>
        <Text
          style={[
            styles.dropdownText,
            {
              color: selectedItem ? Colors.White : Colors.White,
            },
          ]}
        >
          {selectedItem ? selectedItem : placeholder}
        </Text>
        <SvgXml
          xml={handleSvgIcon({
            iconColor: Colors.Black_60,
            iconName: Down,
            iconStroke: Colors.White,
          })}
          width={screenWidth * 0.04}
          height={screenWidth * 0.04}
        />
      </TouchableOpacity>

      <Modal
        isVisible={modalVisible}
        onBackdropPress={closeModal}
        onBackButtonPress={closeModal}
      >
        <View
          style={styles.modalContent}
          accessibilityViewIsModal
          onAccessibilityEscape={closeModal}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {placeholder || label || 'Select an option'}
            </Text>
            <TouchableOpacity
              onPress={closeModal}
              accessibilityRole="button"
              accessibilityLabel="Close selection"
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={items}
            keyExtractor={item => item}
            renderItem={renderItem}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.Background,
  },
  dropdown: {
    justifyContent: 'space-between',
    height: screenWidth * 0.12,
    borderWidth: 1,
    borderColor: Colors.Border,
    borderRadius: 4,
    paddingHorizontal: screenWidth * 0.04,
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    position: 'absolute',
    top: -screenWidth * 0.022,
    left: screenWidth * 0.035,
    zIndex: 1,
    paddingHorizontal: 5,
    backgroundColor: Colors.Background,
    color: Colors.White,
    fontFamily: Medium,
    fontSize: fontSize.h12,
  },
  dropdownText: {
    color: Colors.White,
    fontFamily: Regular,
    fontSize: fontSize.h12,
  },
  modalContent: {
    backgroundColor: Colors.Black_60,
    borderRadius: 6,
    width: '100%',
    alignSelf: 'center',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: screenWidth * 0.04,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
  },
  modalTitle: {
    flex: 1,
    color: Colors.White,
    fontFamily: Medium,
    fontSize: fontSize.h16,
  },
  closeButton: {
    minWidth: 60,
    minHeight: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: Colors.White,
    fontFamily: Medium,
    fontSize: fontSize.h14,
  },
  item: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    paddingVertical: screenWidth * 0.045,
  },
  itemText: {
    color: Colors.White,
    fontFamily: Medium,
    fontSize: fontSize.h18,
  },

  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: screenWidth * 0.04,
  },
  radioCircle: {
    height: screenWidth * 0.05,
    width: screenWidth * 0.05,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.White,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedRadio: {
    backgroundColor: Colors.Primary,
  },
});

export default CustomDropdown;
