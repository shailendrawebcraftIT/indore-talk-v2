import React, { FC } from 'react';
import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth } from '@constants/Scaling';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: string;
  multiline?: boolean;
  maxLength?: number;
  // Shown inside the box, bottom right - used for the description word limit.
  hint?: string;
  error?: string;
  style?: ViewStyle;
}

// Outlined field of the vendor module, the label sits on the border line.
const VendorInput: FC<Props> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline = false,
  maxLength,
  hint,
  error,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={[styles.inputContainer, !!error && styles.inputError]}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          style={[styles.textInput, multiline && styles.multiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          // @ts-ignore
          keyboardType={keyboardType}
          multiline={multiline}
          maxLength={maxLength}
          placeholderTextColor={Colors.Black_60}
          underlineColorAndroid="transparent"
          accessibilityLabel={label}
        />
        {!!hint && <CustomText style={styles.hint}>{hint}</CustomText>}
      </View>
      {!!error && <CustomText style={styles.errorText}>{error}</CustomText>}
    </View>
  );
};

export default VendorInput;

const styles = StyleSheet.create({
  container: {
    marginTop: screenWidth * 0.055,
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: Colors.Black_80,
    borderRadius: 6,
    paddingHorizontal: screenWidth * 0.03,
    paddingBottom: 4,
  },
  inputError: {
    borderColor: Colors.Primary,
  },
  label: {
    position: 'absolute',
    top: -screenWidth * 0.022,
    left: screenWidth * 0.03,
    paddingHorizontal: 5,
    backgroundColor: Colors.Background,
    color: Colors.White,
    fontFamily: Regular,
    fontSize: fontSize.h12,
  },
  textInput: {
    color: Colors.White,
    fontFamily: Regular,
    fontSize: fontSize.h14,
    paddingVertical: 6,
    marginTop: 8,
  },
  multiline: {
    minHeight: screenWidth * 0.26,
    textAlignVertical: 'top',
  },
  hint: {
    alignSelf: 'flex-end',
    fontFamily: Regular,
    fontSize: fontSize.h11,
    color: Colors.Black_60,
    paddingBottom: 4,
  },
  errorText: {
    fontFamily: Regular,
    fontSize: fontSize.h11,
    color: Colors.Primary,
    marginTop: 4,
  },
});
