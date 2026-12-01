import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Easing,
} from 'react-native';
import Wrapper from '@components/globle/Wrapper';
import CustomButton from '@components/globle/CustomButton';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import { validateContactNo, validateEmail } from '@utils/globle';
import { navigate, replace } from '@utils/navigationUtils';
import { useDispatch, useSelector } from 'react-redux';
import { generateOtpThunk } from '@features/slice/generateOtpSlice';
import { TextInput } from 'react-native-paper';
import CustomToast from '@components/globle/CustomModal';
import axiosInstance from '@features/apiConfig';

const Logo: FC<{ opacity: Animated.Value }> = ({ opacity }) => (
  <Animated.View style={[styles.logoContainer, { opacity }]}>
    <Image
      source={require('@assets/images/splash_logo.png')}
      style={styles.logoStyle}
    />
  </Animated.View>
);

const EmailInput: FC<{
  value: string;
  onChange: (text: string) => void;
  error: string;
  maxLength?: number;
}> = ({ value, onChange, error, maxLength }) => (
  <>
    <TextInput
      // @ts-ignore
      mode="outlined"
      label="WhatsApp Number"
      placeholder="Enter WhatsApp number"
      autoFocus
      style={styles.textInput}
      textColor={Colors.White}
      placeholderTextColor={Colors.Placeholder}
      outlineStyle={styles.outlineStyle}
      theme={{ colors: { primary: Colors.White } }}
      value={value}
      onChangeText={onChange}
      keyboardType="phone-pad"
      maxLength={10}
    />
    {error && <CustomText style={styles.error}>{error}</CustomText>}
  </>
);

const SubmitButton: FC<{
  isLoading: boolean;
  isEnabled: boolean;
  onPress: () => void;
}> = ({ isLoading, isEnabled, onPress }) => (
  <View style={styles.buttonContainer}>
    {isLoading ? (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.White} size={fontSize.h22} />
      </View>
    ) : (
      <CustomButton
        style={{
          backgroundColor: isEnabled ? Colors.Primary : Colors.Disabled,
          borderRadius: 4,
          height: screenWidth * 0.1,
        }}
        title="Login"
        textStyle={styles.buttonText}
        onPress={onPress}
        disabled={!isEnabled}
      />
    )}
  </View>
);

const SkipButton: FC = () => (
  <View style={styles.skipButtonContainer}>
    <CustomButton
      onPress={() => replace('Onboarding')}
      style={styles.skipButton}
      title="Skip Login"
      textStyle={styles.buttonText}
    />
  </View>
);

const TermsText: FC = () => (
  <Text style={styles.termsText}>
    Read
    <Text
      onPress={() => {
        navigate('AboutUs', {
          title: 'Terms of USe',
          url: 'https://indoretalk.com/terms-of-use.html',
        });
      }}
      style={styles.termsLink}
    >
      {' '}
      Terms of Use
    </Text>
    <Text style={styles.termsText}>
      {' '}
      and{' '}
      <Text
        onPress={() => {
          navigate('AboutUs', {
            title: 'Privacy Policy',
            url: 'https://indoretalk.com/privacy-policy.html',
          });
        }}
        style={styles.termsLink}
      >
        Privacy Policy
      </Text>
    </Text>
  </Text>
);

const Login: FC = () => {
  const [email, setEmail] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [openToast, setOpenToast] = useState<boolean>(false);
  const dispatch = useDispatch();
  const { loading } = useSelector((state: any) => state.generateOtp);
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const formTranslateY = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    Animated.timing(logoOpacity, {
      toValue: 1,
      duration: 1000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    Animated.timing(formTranslateY, {
      toValue: 0,
      duration: 800,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [logoOpacity, formTranslateY]);

  const handleEmailChange = (text: string) => {
    setEmail(text.toLowerCase());
    if (validateContactNo(text)) {
      setError('');
    } else {
      setError('Please enter a 10-digit WhatsApp number.');
    }
  };

  const handleSubmit = useCallback(async () => {
    const trimmedInput = email?.trim();
    // const isEmail = validateEmail(trimmedInput);
    const isPhone = validateContactNo(trimmedInput);

    if (!isPhone) {
      setError('Please enter a 10-digit WhatsApp number.');
      return;
    }

    setError('');
    try {
      // if (isEmail) {
      //   const params = { email: trimmedInput };

      //   // 📨 Call email-based login API
      //   // @ts-ignore
      //   const response = await dispatch(generateOtpThunk({ params }));
      //   // @ts-ignore
      //   if (response?.payload?.message === 'OTP sent successfully.') {
      //     navigate('OtpVerify', { value: trimmedInput });
      //   }
      // } else
      if (isPhone) {
        const params = { mobile_number: Number(trimmedInput) };
        // console.log(params, 'params');
        // 📲 Call phone-based WhatsApp login API
        // Replace `generateOtpThunk` with the correct thunk for WhatsApp login
        setIsLoading(true);

        const response = await axiosInstance.post(
          'generate-whatsapp-otp',
          params,
        );
        // const response = await axios.post(
        //   'https://indoretalk.webcraft.co.in/api/generate-whatsapp-otp',
        //   params,
        // );
        // console.log(response?.data?.messages[0]?.message_status, 'response');

        setIsLoading(false);
        // @ts-ignore
        if (response?.data?.messages[0]?.message_status === 'accepted') {
          navigate('OtpVerify', { value: trimmedInput });
        }
      }
    } catch (error) {
      /* console.log('Login error:', error); */
      setIsLoading(false);
      setError('Something went wrong. Please try again.');
    }
  }, [email, dispatch]);

  return (
    <Wrapper>
      <KeyboardAvoidingView
        style={styles.container}
        // @ts-ignore
        behavior={Platform.OS === 'ios' ? 'padding' : 'adjustResize'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled"
        >
          <Logo opacity={logoOpacity} />
          <Animated.View
            style={[
              styles.inputContainer,
              { transform: [{ translateY: formTranslateY }] },
            ]}
          >
            <EmailInput
              value={email}
              onChange={handleEmailChange}
              error={error}
              // maxLength={isEmail ? 50 : 10}
            />
            <SubmitButton
              isLoading={loading || isLoading}
              isEnabled={email?.length > 0}
              onPress={handleSubmit}
            />
            <View style={styles.separator} />
            <SkipButton />
            <TermsText />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
      <CustomToast isVisible={openToast} message={error} />
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollViewContent: { flexGrow: 1 },
  logoContainer: {
    alignItems: 'center',
    marginTop: screenWidth * 0.28,
  },
  logoStyle: {
    width: screenWidth * 0.465,
    height: screenWidth * 0.323,
    resizeMode: 'contain',
  },
  inputContainer: {
    paddingHorizontal: screenWidth * 0.04,
    marginTop: screenWidth * 0.18,
  },
  textInput: {
    backgroundColor: Colors.Background,
    height: screenWidth * 0.13,
  },
  outlineStyle: {
    borderColor: Colors.Border,
    borderWidth: 2,
    borderRadius: 4,
  },
  buttonContainer: {
    marginTop: screenWidth * 0.07,
  },
  loadingContainer: {
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    height: screenWidth * 0.1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonContainer: {
    width: screenWidth * 0.4,
    alignSelf: 'center',
  },
  skipButton: {
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    height: screenWidth * 0.1,
  },
  buttonText: {
    fontSize: fontSize.h16,
    fontFamily: Medium,
  },
  separator: {
    width: '100%',
    height: 1.2,
    backgroundColor: '#414141',
    marginVertical: screenWidth * 0.07,
  },
  termsText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    color: Colors.White,
    textAlign: 'center',
    marginTop: screenWidth * 0.032,
  },
  termsLink: {
    color: Colors.Primary,
    textDecorationLine: 'underline',
    fontFamily: SemiBold,
  },
  error: {
    fontSize: fontSize.h14,
    fontFamily: Regular,
    color: Colors.Primary,
    marginTop: 10,
  },
});

export default Login;
