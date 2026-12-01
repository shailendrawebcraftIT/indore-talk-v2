import {
  ActivityIndicator,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { FC, useCallback, useEffect, useState } from 'react';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import { fontSize, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { goBack, navigate, replace } from '@utils/navigationUtils';
import { Colors } from '@constants/Colors';
import CustomButton from '@components/globle/CustomButton';
import { useDispatch, useSelector } from 'react-redux';
import { otpVerifyThunk } from '@features/slice/verifyOtpSlice';
import { isValidOtp, validateContactNo, validateEmail } from '@utils/globle';
import * as Animatable from 'react-native-animatable';
import { generateOtpThunk } from '@features/slice/generateOtpSlice';
import { useRoute } from '@react-navigation/native';
import { loginThunk } from '@features/slice/loginSlice';
import Toast from 'react-native-toast-message';
import OtpInput from '@components/ui/OtpInput';
import useStorage from '@utils/useStorage';
import axiosInstance from '@features/apiConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OtpVerify: FC = () => {
  const route = useRoute();
  const params = route?.params;
  // @ts-ignore
  const email = params?.value;
  const [seconds, setSeconds] = useState<number>(60);
  const [otp, setOtp] = useState<string>('');
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const dispatch = useDispatch();
  const { loading } = useSelector((state: any) => state.otp);
  const { fcmToken } = useStorage();

  useEffect(() => {
    let timer: any;
    if (seconds > 0) {
      setIsDisabled(true);
      timer = setInterval(() => {
        setSeconds(prev => prev - 1);
      }, 1000);
    } else {
      setIsDisabled(false);
      clearInterval(timer);
    }

    return () => clearInterval(timer);
  }, [seconds]);

  const checkLogin = useCallback(
    async (token: string) => {
      const trimmedInput = email?.trim();
      const isEmail = validateEmail(trimmedInput);
      let params = {
        login_type: isEmail ? 'google' : 'mobile',
        access_tokens: token,
        refresh_tokens: token,
        fcm_token: fcmToken,
        device_type: Platform.OS === 'android' ? 'Android' : 'iOS',
        ...(isEmail
          ? { email: trimmedInput }
          : { mobile_number: trimmedInput }),
      };

      // @ts-ignore
      await dispatch(loginThunk({ params }))
        .unwrap()
        .then((res: any) => {
          if (res?.on_board_status == 'signin') {
            replace('BottomTab');
          } else {
            navigate('Signup', {
              screen: 'Otp',
              ...(isEmail
                ? { emailId: trimmedInput }
                : { mobile_number: trimmedInput }),
            });
          }
        });
    },
    [dispatch, email, fcmToken],
  );
  const handleSubmit = useCallback(async () => {
    if (isValidOtp(otp)) {
      const trimmedInput = email?.trim();
      const isEmail = validateEmail(trimmedInput);
      let params = isEmail
        ? { otp, email: trimmedInput }
        : {
            type: 'mobile',
            mobile_number: trimmedInput,
            otp: otp,
          };
      // @ts-ignore
      await dispatch(otpVerifyThunk({ params }))
        .unwrap()
        .then(async (res: any) => {
          // The thunk validates and stores the token before it resolves.
          const token = res.accessToken;
          const isVendor = res?.is_vendor ?? res?.data?.is_vendor;
          await AsyncStorage.setItem(
            'isVendor',
            String([true, 1, '1'].includes(isVendor)),
          );
          await checkLogin(token);
        })
        .catch((error: any) => {
          const errorMessage =
            error?.response?.data?.message ||
            error?.message ||
            'Something went wrong. Please try again after some time!';
          Toast.show({
            type: 'normalToast',
            props: {
              msg: errorMessage,
            },
          });
        });
    } else {
      Toast.show({
        type: 'warningToast',
        props: {
          msg: 'The OTP you entered is not valid. Please check and try again.',
        },
      });
    }
  }, [otp, dispatch, email, checkLogin]);

  const resendCode = useCallback(async () => {
    setSeconds(60);
    setOtp('');
    const trimmedInput = email?.trim();
    const isEmail = validateEmail(trimmedInput);
    const isPhone = validateContactNo(trimmedInput);
    try {
      if (isEmail) {
        const params = { email: trimmedInput };
        // @ts-ignore
        await dispatch(generateOtpThunk({ params })).unwrap();
      } else if (isPhone) {
        const params = { mobile_number: Number(trimmedInput) };
        // 📲 Call phone-based WhatsApp login API
        // Replace `generateOtpThunk` with the correct thunk for WhatsApp login
        await axiosInstance.post('generate-whatsapp-otp', params);
      }
    } catch (error) {
      /* console.log('Login error:', error); */
      // setError('Something went wrong. Please try again.');
    }
  }, [email, dispatch]);

  useEffect(() => {
    const backAction = () => {
      goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  return (
    <Wrapper>
      <CustomHeader
        title="Verification"
        left={true}
        right={false}
        onBack={goBack}
      />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollViewContent}
          keyboardShouldPersistTaps="handled"
        >
          <Animatable.View
            animation="fadeInDown"
            duration={800}
            style={styles.logoContainer}
          >
            <Image
              source={require('@assets/images/splash_logo.png')}
              style={styles.logoStyle}
            />
          </Animatable.View>
          <View style={styles.textContainer}>
            <Animatable.Text
              animation="fadeInUp"
              duration={800}
              style={styles.title}
            >
              Verification
            </Animatable.Text>
            <Animatable.Text
              animation="fadeInUp"
              duration={1000}
              style={styles.description}
            >
              We've sent you a verification code on WhatsApp.
            </Animatable.Text>
            <Animatable.Text
              animation="fadeInUp"
              duration={1200}
              style={styles.email}
            >
              {email}
            </Animatable.Text>
            <OtpInput value={otp} onChange={setOtp} editable={!loading} />
            <Animatable.Text
              animation="fadeInUp"
              duration={1400}
              style={styles.email}
            >
              {isDisabled ? `Resend code in` : 'You can resend OTP now'}
              {isDisabled && <Text style={styles.timerText}> {seconds}s</Text>}
              {!isDisabled && (
                <Text onPress={resendCode} style={styles.timerText}>
                  {' '}
                  Resend
                </Text>
              )}
            </Animatable.Text>

            <View style={styles.buttonContainer}>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={Colors.White} size={fontSize.h22} />
                </View>
              ) : (
                <CustomButton
                  title="Continue"
                  style={{
                    backgroundColor: /^\d{6}$/.test(otp)
                      ? Colors.Primary
                      : Colors.Disabled,
                    height: screenWidth * 0.1,
                  }}
                  onPress={handleSubmit}
                  disabled={!/^\d{6}$/.test(otp)}
                />
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Wrapper>
  );
};

export default OtpVerify;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: screenWidth * 0.25,
  },
  logoStyle: {
    width: screenWidth * 0.32,
    height: screenWidth * 0.22,
    resizeMode: 'contain',
  },
  textContainer: {
    marginHorizontal: screenWidth * 0.072,
  },
  title: {
    textAlign: 'center',
    marginTop: screenWidth * 0.063,
    fontFamily: SemiBold,
    fontSize: fontSize.h24,
  },
  description: {
    textAlign: 'center',
    marginTop: screenWidth * 0.02,
    fontFamily: Regular,
    fontSize: fontSize.h14,
    color: Colors.White,
  },
  email: {
    textAlign: 'center',
    marginTop: screenWidth * 0.02,
    fontFamily: SemiBold,
    fontSize: fontSize.h14,
    color: Colors.White,
  },
  timerText: {
    color: Colors.Primary,
  },
  loadingContainer: {
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    height: screenWidth * 0.1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    marginTop: screenWidth * 0.05,
  },
});
