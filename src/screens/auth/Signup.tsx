import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import CustomText from '@components/globle/CustomText';
import CustomButton from '@components/globle/CustomButton';
import useStorage from '@utils/useStorage';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenHeight,
  screenWidth,
} from '@constants/Scaling';
import { goBack, navigate, replace } from '@utils/navigationUtils';
import { API_URL } from '@features/apiConfig';
import {
  showSessionExpireAlert,
  validateContactNo,
  validateEmail,
} from '@utils/globle';
import CustomTextInput from '@components/globle/CustomTextInput';

const InputField = ({ label, value, onChangeText, error, ...props }: any) => (
  <View style={{ marginBottom: screenWidth * 0.05 }}>
    <CustomTextInput
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={props?.placeholder}
      maxLength={props?.maxLength}
      keyboardType={props.keyboardType}
    />
    {error && <CustomText style={styles.errorText}>{error}</CustomText>}
  </View>
);

const Signup = () => {
  const route = useRoute();
  // @ts-ignore
  const { screen, emailId, mobile_number, display_name } = route.params || {};
  const { token, profile, fcmToken } = useStorage();
  const [name, setName] = useState(display_name || '');
  const [email, setEmail] = useState(emailId || '');
  const [contactNo, setContactNo] = useState(mobile_number || '');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ name: '', email: '', contactNo: '' });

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

  const validateFields = () => {
    const newErrors = {
      name: name ? '' : "Your name can't be empty.",
      email: email ? '' : "Email can't be empty.",
      contactNo: contactNo
        ? validateContactNo(contactNo)
          ? ''
          : 'Please enter a valid contact number.'
        : "Contact number can't be empty.",
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  const handleSubmit = async () => {
    if (!validateFields()) {
      setTimeout(() => setErrors({ name: '', email: '', contactNo: '' }), 4000);
      return;
    }

    let device_type = Platform.OS === 'android' ? 'Android' : 'iOS';
    const formData = new FormData();
    formData.append('display_name', name);
    formData.append('email', email);
    // formData.append('mobile_number', `+91${contactNo}`);
    formData.append('mobile_number', contactNo);
    formData.append('user_id', profile?.id);
    formData.append(
      'login_type',
      profile?.social_provider?.login_type
        ? profile?.social_provider?.login_type
        : 'google',
    );
    formData.append('profile_pic', null);
    formData.append('fcm_token', fcmToken);
    formData.append('device_type', device_type);

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}profile`, {
        method: 'POST',
        headers: { token: `${token}` },
        body: formData,
      });
      const result = await response.json();
      /* console.log(result?.data); */

      if (result?.status == 'success') {
        AsyncStorage.setItem('display_name', result?.data?.display_name);
        AsyncStorage.setItem('emailId', result?.data?.email);
        AsyncStorage.setItem('mobile_number', result?.data?.mobile_number);

        Toast.show({
          type: 'successToast',
          props: {
            msg:
              screen === 'Otp'
                ? 'Profile Created Successfully'
                : 'Profile Updated Successfully',
          },
        });
        screen === 'Otp' ? replace('BottomTab') : goBack();
      }
      // ✅ Check for "email already taken" condition
      else if (
        result?.data?.email?.[0] === 'The email has already been taken.'
      ) {
        Toast.show({
          type: 'normalToast',
          props: {
            msg: result?.data?.email?.[0] || 'Something went wrong.',
          },
        });
      } else {
        showSessionExpireAlert();
      }
    } catch (error) {
      Toast.show({
        type: 'normalToast',
        props: {
          msg: 'Something went wrong.',
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Wrapper>
      <CustomHeader title="My Profile" left={true} onBack={goBack} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <CustomText style={styles.logoText}>
                {name.charAt(0) || 'U'}
              </CustomText>
            </View>
            <CustomText style={styles.userText}>{name || 'User'}</CustomText>
            <InputField
              label="Name"
              value={name}
              onChangeText={setName}
              error={errors.name}
              placeholder="Enter your name."
            />

            <InputField
              label="Email-Id"
              value={email}
              onChangeText={(text: any) => setEmail(text.toLowerCase())}
              error={errors.email}
              keyboardType="email-address"
              placeholder="Enter your email address."
            />
            <InputField
              label="Contact No."
              value={contactNo}
              onChangeText={setContactNo}
              error={errors.contactNo}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="Enter your contact no."
            />
          </View>

          <View style={styles.buttonContainer}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={Colors.White} size={fontSize.h22} />
              </View>
            ) : (
              <CustomButton
                style={styles.button}
                title="Save Details"
                textStyle={styles.buttonText}
                onPress={handleSubmit}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* <View style={styles.footerContainer}>
        <View style={styles.buttonContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={Colors.White} size={fontSize.h22} />
            </View>
          ) : (
            <CustomButton
              style={styles.button}
              title="Save Details"
              textStyle={styles.buttonText}
              onPress={handleSubmit}
            />
          )}
        </View>
      </View> */}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  // container: { flex: 1 },
  container: { flexGrow: 1, paddingBottom: 120 },
  logoContainer: { margin: screenWidth * 0.04 },
  logo: {
    width: screenWidth * 0.25,
    height: screenWidth * 0.25,
    backgroundColor: Colors.Black_80,
    borderWidth: 3,
    borderColor: Colors.Primary,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  logoText: {
    fontFamily: Regular,
    fontSize: 40,
    marginLeft: 2.5,
    textTransform: 'capitalize',
    marginTop: 5,
  },
  userText: {
    fontFamily: Regular,
    fontSize: fontSize.h18,
    textAlign: 'center',
    marginVertical: screenWidth * 0.04,
  },
  textInput: {
    backgroundColor: Colors.Background,
    height: screenWidth * 0.13,
    marginTop: screenWidth * 0.04,
    width: '100%',
  },
  button: {
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    height: screenWidth * 0.1,
  },
  buttonText: {
    fontSize: fontSize.h16,
    fontFamily: Medium,
  },
  loadingContainer: {
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    height: screenWidth * 0.1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: fontSize.h12,
    color: Colors.Primary,
    marginTop: 10,
  },
  // buttonContainer: {
  //   marginTop: screenWidth * 0.10,
  //   width: '100%'

  // },
  footerContainer: {
    position: 'absolute',
    width: '100%',
    alignSelf: 'center',
    bottom: Platform.OS == 'android' ? screenWidth * 0.04 : screenWidth * 0.06,

    backgroundColor: Colors.Background,
  },
  buttonContainer: {
    marginVertical: screenWidth * 0.04,
    width: '92%',
    alignSelf: 'center',
    marginBottom: screenHeight >= 700 ? screenWidth * 0.14 : screenWidth * 0.04,
  },
});

export default Signup;
