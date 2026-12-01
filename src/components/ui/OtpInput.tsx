import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors } from '@constants/Colors';
import { SemiBold } from '@constants/Scaling';

type Props = {
  value: string;
  onChange: (value: string) => void;
  editable?: boolean;
};

const LENGTH = 6;

// One native input keeps paste, autofill and backspace in the same edit session.
export default function OtpInput({ value, onChange, editable = true }: Props) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, LENGTH - 1);

  return (
    <View style={styles.container}>
      <View
        style={styles.boxes}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length: LENGTH }, (_, index) => (
          <View
            key={index}
            style={[
              styles.box,
              focused && index === activeIndex && styles.activeBox,
            ]}
          >
            <Text style={styles.digit}>{value[index] || ''}</Text>
          </View>
        ))}
      </View>
      <TextInput
        accessibilityLabel="6-digit verification code"
        accessibilityHint="Enter or paste the verification code"
        testID="otp-input"
        style={styles.input}
        value={value}
        onChangeText={text =>
          onChange(text.replace(/[^0-9]/g, '').slice(0, LENGTH))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        selection={{ start: value.length, end: value.length }}
        editable={editable}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        importantForAutofill="yes"
        autoCorrect={false}
        autoCapitalize="none"
        caretHidden
        contextMenuHidden={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', marginTop: 24, marginBottom: 16 },
  boxes: { flexDirection: 'row', gap: 8 },
  box: {
    flex: 1,
    height: 56,
    borderWidth: 1,
    borderColor: Colors.Border,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBox: { borderColor: Colors.Primary, borderWidth: 2 },
  digit: { color: Colors.White, fontFamily: SemiBold, fontSize: 24 },
  input: {
    ...StyleSheet.absoluteFillObject,
    color: 'transparent',
    backgroundColor: 'transparent',
    fontSize: 24,
    padding: 0,
  },
});
