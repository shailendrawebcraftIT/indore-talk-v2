// @ts-ignore
import _ from 'lodash';
import CustomButton from '@components/globle/CustomButton';
import CustomHeader from '@components/globle/CustomHeader';
import CustomText from '@components/globle/CustomText';
import CustomTextInput from '@components/globle/CustomTextInput';
import Wrapper from '@components/globle/Wrapper';
import CustomDropdown from '@components/ui/Dropdown';
import {Colors} from '@constants/Colors';
import {EnguiryData} from '@constants/Data';
import {fontSize, Regular, screenHeight, screenWidth} from '@constants/Scaling';
import {API_URL} from '@features/apiConfig';
import {goBack} from '@utils/navigationUtils';
import useStorage from '@utils/useStorage';
import React, {FC, useEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  View,
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Toast from 'react-native-toast-message';
import {
  showSessionExpireAlert,
  validateContactNo,
  validateEmail,
} from '@utils/globle';

const Connect: FC = () => {
  const {token, profile} = useStorage();
  const [name, setName] = useState('');
  const [emailId, setEmailId] = useState('');
  const [category, setCategory] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    name: '',
    category: '',
    contactDetails: '',
    address: '',
    mapLocation: '',
    description: '',
    emailId: '',
  });

  const validateInput = () => {
    const newErrors = {
      name: name ? '' : "Your name can't be empty.",
      emailId: emailId
        ? validateEmail(emailId)
          ? ''
          : 'Please enter a valid email address.'
        : "Email-Id can't be empty.",
      contactDetails: contactDetails
        ? validateContactNo(contactDetails)
          ? ''
          : 'Please enter a valid contact number.'
        : "Contact number can't be empty.",
      mapLocation: address ? '' : "Address can't be empty.",
      category: category ? '' : "Category can't be empty.",
      description: description
        ? description.length <= 5
          ? 'Description must exceed 5 characters.'
          : ''
        : "Description can't be empty.",
    };

    return newErrors;
  };

  const handleSubmit = async () => {
    const newErrors: any = validateInput();
    setErrors(newErrors);
    if (_.isEmpty(_.pickBy(newErrors))) {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', emailId?.toLocaleLowerCase());
      formData.append('contact_number', contactDetails);
      formData.append('user_id', profile?.id);
      formData.append('login_type', profile?.social_provider?.login_type);
      formData.append('enquiry_type', category);
      formData.append('description', description);
      formData.append('city', address);
      formData.append('connect_doc', '');

      try {
        const response = await fetch(`${API_URL}connect`, {
          method: 'POST',
          headers: {token: `${token}`},
          body: formData,
        });
        const result = await response.json();
        if (result?.status == 'success') {
          Toast.show({
            type: 'successToast',
            props: {msg: 'Thank you for the submission.'},
          });
          // Clear form fields
          setName('');
          setEmailId('');
          setAddress('');
          setDescription('');
          setContactDetails('');
        } else {
          showSessionExpireAlert();
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    } else {
      // Clear errors after a timeout
      _.forEach(newErrors, (value: any, key: any) => {
        if (value) {
          setTimeout(() => {
            setErrors(prevErrors => ({...prevErrors, [key]: ''}));
          }, 4000);
        }
      });
    }
  };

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
      <CustomHeader title="Connect" left={true} onBack={goBack} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={{
            paddingBottom: 50,
          }}
          showsVerticalScrollIndicator={false}>
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
              marginTop: 5,
            }}>
            <CustomTextInput
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder="Write your name"
            />
            {errors.name && (
              <CustomText style={styles.errorText}>{errors.name}</CustomText>
            )}
          </View>
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
            }}>
            <CustomTextInput
              label="Email-ID"
              value={emailId?.toLocaleLowerCase()}
              onChangeText={setEmailId}
              placeholder="Email-ID"
              keyboardType="email-address"
            />
            {errors.emailId && (
              <CustomText style={styles.errorText}>{errors.emailId}</CustomText>
            )}
          </View>
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
            }}>
            <CustomTextInput
              label="Contact No"
              value={contactDetails}
              onChangeText={setContactDetails}
              placeholder="Contact Details"
              keyboardType="phone-pad"
              maxLength={10}
            />
            {errors.contactDetails && (
              <CustomText style={styles.errorText}>
                {errors.contactDetails}
              </CustomText>
            )}
          </View>
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
            }}>
            <CustomTextInput
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your Address"
            />
            {errors.mapLocation && (
              <CustomText style={styles.errorText}>
                {errors.mapLocation}
              </CustomText>
            )}
          </View>
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
            }}>
            <CustomDropdown
              items={EnguiryData}
              onSelect={setCategory}
              placeholder="Type of Enquiry"
            />
            {errors.category && (
              <CustomText style={styles.errorText}>
                {errors.category}
              </CustomText>
            )}
          </View>
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
            }}>
            <CustomTextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Please describe your business"
              multiline
              maxLength={60}
            />
            {errors.description && (
              <CustomText style={styles.errorText}>
                {errors.description}
              </CustomText>
            )}
          </View>
          <CustomText style={styles.charLimitText}>
            60 Characters only
          </CustomText>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footerContainer}>
        <View style={styles.buttonContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={Colors.White} size={fontSize.h22} />
            </View>
          ) : (
            <CustomButton
              title="Submit"
              onPress={handleSubmit}
              style={{
                backgroundColor: Colors.Primary,
                height: screenWidth * 0.1,
                position: 'absolute',
                   bottom: 0,

              }}
            />
          )}
        </View>
      </View>
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '92%',
    alignSelf: 'center',
  },
  errorText: {
    fontSize: fontSize.h12,
    color: Colors.Primary,
  },
  loadingContainer: {
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    height: screenWidth * 0.1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  charLimitText: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
    marginTop: -15,
    color: Colors.White,
    textAlign: 'right',
    paddingBottom: Platform.OS === 'ios' ? 40 : 50,
  },
  footerContainer: {
    position: 'absolute',
    width: '100%',
    alignSelf: 'center',
    bottom: 0,
    backgroundColor: Colors.Background,
  },
  buttonContainer: {
    marginVertical: screenWidth * 0.04,
    width: '92%',
    alignSelf: 'center',
    marginBottom: screenHeight > 800 ? screenWidth * 0.14 : screenWidth * 0.06,
  },
});

export default Connect;
