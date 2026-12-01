import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const useStorage = () => {
  const [token, setToken] = useState<string | null>(null);
  const [loginDate, setLoginDate] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState<any>(null);
  const [emailId, setEmailId] = useState<any>(null);
  const [mobileNumber, setMobileNumber] = useState<any>(null);
  const [mainCategory, setMainCategory] = useState<any>(null);
  const [fcmToken, setFCMToken] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isVendor, setIsVendor] = useState<boolean>(false);

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('access_token');
        const storedLoginDate = await AsyncStorage.getItem('loginDate');
        const storedProfile = await AsyncStorage.getItem('profile');
        const storedIsVendor = await AsyncStorage.getItem('isVendor');

        const storedMainCategory = await AsyncStorage.getItem('mainCategory');
        // @ts-ignore
        const profile = JSON.parse(storedProfile);
        setToken(storedToken);
        setLoginDate(storedLoginDate);
        setProfile(profile);
        setMainCategory(storedMainCategory);
        setIsVendor(storedIsVendor === 'true');
      } catch (error) {
        console.error('Error retrieving token from AsyncStorage', error);
        setToken(null);
        setLoginDate(null);
        setProfile(null);
        setMainCategory(null);
        setIsVendor(false);
      } finally {
        setLoading(false);
      }
    };

    fetchToken();
  }, []);
  useFocusEffect(
    useCallback(() => {
      const fetchToken = async () => {
        try {
          const storedToken = await AsyncStorage.getItem('access_token');
          const storedLoginDate = await AsyncStorage.getItem('loginDate');
          const storedProfile = await AsyncStorage.getItem('profile');
          setToken(storedToken);
          setLoginDate(storedLoginDate);
          setProfile(storedProfile ? JSON.parse(storedProfile) : null);
          const name = await AsyncStorage.getItem('display_name');
          const emailId = await AsyncStorage.getItem('emailId');
          const mobileNumber = await AsyncStorage.getItem('mobile_number');
          const fcmToken = await AsyncStorage.getItem('fcmToken');
          const storedIsVendor = await AsyncStorage.getItem('isVendor');
          setIsVendor(storedIsVendor === 'true');
          setName(name);
          setEmailId(emailId);
          setMobileNumber(mobileNumber);
          setFCMToken(fcmToken);
        } catch (error) {
          console.error('Error retrieving token from AsyncStorage', error);
          setName(null);
          setEmailId(null);
          setMobileNumber(null);
          setIsVendor(false);
        } finally {
          setLoading(false);
        }
      };

      fetchToken();
    }, []),
  );

  return {
    token,
    loginDate,
    profile,
    loading,
    mainCategory,
    name,
    emailId,
    mobileNumber,
    fcmToken,
    isVendor,
  };
};

export default useStorage;
