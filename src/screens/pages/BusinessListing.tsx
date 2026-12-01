import CustomButton from '@components/globle/CustomButton';
import CustomHeader from '@components/globle/CustomHeader';
import CustomText from '@components/globle/CustomText';
import CustomTextInput from '@components/globle/CustomTextInput';
import Wrapper from '@components/globle/Wrapper';
import CustomDropdown from '@components/ui/Dropdown';
import {Colors} from '@constants/Colors';
import {CategoryData} from '@constants/Data';
import {fontSize, Regular, screenHeight, screenWidth} from '@constants/Scaling';
import axiosInstance from '@features/apiConfig';
import {goBack} from '@utils/navigationUtils';
import useStorage from '@utils/useStorage';
import React, {FC, useEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Image,
  View,
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Toast from 'react-native-toast-message';
// @ts-ignore
import _ from 'lodash';
import {validateContactNo} from '@utils/globle';
import {G} from 'react-native-svg';
import MyBookings from './MyBookings';

const BusinessListing: FC = () => {
  const {token, profile} = useStorage();
  const [companyName, setCompanyName] = useState('');
  const [name, setName] = useState('');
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
    companyName: '',
  });

  const handleSubmit = async () => {
    const newErrors = {
      name: '',
      companyName: '',
      category: '',
      contactDetails: '',
      address: '',
      mapLocation: '',
      description: '',
    };

    // Validation checks
    if (!companyName) newErrors.companyName = "Company name can't be empty.";
    if (!contactDetails) {
      newErrors.contactDetails = "Contact number can't be empty.";
    } else {
      if (!validateContactNo(contactDetails)) {
        newErrors.contactDetails = 'Please enter a valid contact number.';
      }
    }
    if (!name) newErrors.name = "Your full name can't be empty.";
    if (!address) newErrors.mapLocation = "Address can't be empty.";
    if (!category) newErrors.category = "Category can't be empty.";
    if (!description) {
      newErrors.description = "Description can't be empty.";
    } else if (description?.length <= 5) {
      newErrors.description = 'Description cannot exceed 5 characters.';
    }

    setErrors(newErrors);
    // If there are no errors, proceed with the API call
    if (!_.some(newErrors, (error: any) => error)) {
      const payload = {
        user_id: profile?.id,
        login_type: profile?.social_provider?.login_type,
        company_name: companyName,
        contact_number: contactDetails,
        complete_name: name,
        address,
        business_category: category,
        describe: description,
      };
      setLoading(true);
      const params = JSON.stringify(payload);

      try {
        const response = await axiosInstance.post('listing/enquiry', params);
        if (response?.data?.status === 'success') {
          Toast.show({
            type: 'successToast',
            props: {msg: 'Thank you for the submission.'},
          });

          // Clear form fields
          setName('');
          setCategory('');
          setCompanyName('');
          setAddress('');
          setDescription('');
          setContactDetails('');
        }
      } catch (error) {
        // console.log(error, '---');
      } finally {
        setLoading(false);
      }
    } else {
      // Clear errors after a timeout using Lodash debounce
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
      <CustomHeader title="List Your Business" left={true} onBack={goBack} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Image
            source={require('@assets/images/business.png')}
            style={{
              width: screenWidth * 0.3,
              height: screenWidth * 0.3,
              alignSelf: 'center',
              marginBottom: screenWidth * 0.08,
              resizeMode: 'contain',
            }}
          />
          <View
            style={{
              marginBottom: screenWidth * 0.05,
              gap: 5,
            }}>
            <CustomTextInput
              label="Company Name"
              value={companyName}
              onChangeText={setCompanyName}
              placeholder="Write your company name"
            />
            {errors.companyName && (
              <CustomText style={styles.errorText}>
                {errors.companyName}
              </CustomText>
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
              label="Your Full Name"
              value={name}
              onChangeText={setName}
              placeholder="Enter your Full Name"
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
              items={CategoryData}
              onSelect={setCategory}
              placeholder="Business Category"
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
          <CustomText
            style={{
              fontFamily: Regular,
              fontSize: fontSize.h12,
              color: Colors.White,
              textAlign: 'right',
              marginTop: -15,
              paddingBottom: Platform.OS === 'ios' ? 80 : 110,
            }}>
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
    flex: 1,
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

export default BusinessListing;
