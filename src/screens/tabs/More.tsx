import {
  BackHandler,
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Wrapper from '@components/globle/Wrapper';
import CustomText from '@components/globle/CustomText';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import { SvgXml } from 'react-native-svg';
import { handleSvgIcon } from '@utils/globle';
import {
  About,
  Calendar,
  Career,
  Chat,
  Delete,
  Help,
  ListBusiness,
  Logout,
  OrderIcon,
  Privacy,
  Right,
  Terms,
  Vendor,
} from '@assets/icons/svg';
import LogoutModal from '@components/globle/LogoutModal';
import { navigate, replace } from '@utils/navigationUtils';
import useStorage from '@utils/useStorage';
import LoginModal from '@components/globle/LoginModal';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { vendorAccountStatusKey } from '@features/vendorAccountStatus';

const More = () => {
  const { token, profile, name, emailId, mobileNumber, loading: storageLoading } =
    useStorage();
  const [vendorStatus, setVendorStatus] = useState<{ key: string; status: string } | null>(null);
  const statusRef = useRef<{ key: string; status: string } | null>(null);
  const [vendorError, setVendorError] = useState('');
  const [statusRetry, setStatusRetry] = useState(0);
  const userId = profile?.id;
  const loginType = profile?.social_provider?.login_type || 'mobile';
  const statusKey = vendorAccountStatusKey(userId, loginType);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setVendorError('');
    if (storageLoading) return () => controller.abort();
    if (!token || !userId) {
      statusRef.current = null;
      setVendorStatus(null);
      return () => controller.abort();
    }
    const applyStatus = (status: string) => {
      if (statusRef.current?.key !== statusKey || statusRef.current.status !== status) {
        const next = { key: statusKey, status };
        statusRef.current = next;
        setVendorStatus(next);
      }
    };
    (async () => {
      try {
        const savedStatus = await AsyncStorage.getItem(statusKey);
        if (controller.signal.aborted) return;
        if (savedStatus) applyStatus(savedStatus);
        else {
          statusRef.current = null;
          setVendorStatus(null);
        }
      } catch {
        if (!controller.signal.aborted && statusRef.current?.key !== statusKey) {
          setVendorError('Unable to load vendor status. Tap to retry.');
        }
      }
    })();
    return () => controller.abort();
  // statusRetry intentionally reruns the status check when the retry row is tapped.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, userId, loginType, statusKey, storageLoading, statusRetry]));
  const hasVendorStatus = !!token && vendorStatus?.key === statusKey;
  const isVendor = hasVendorStatus && vendorStatus?.status === 'active';
  const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
  const toggleLoginModal = () => {
    setLoginModalVisible(!loginModalVisible);
  };
  const [logoutModalVisible, setLogoutModalVisible] = useState<boolean>(false);
  const toggleLogoutModal = () => {
    setLogoutModalVisible(!logoutModalVisible);
  };

  useEffect(() => {
    const backAction = () => {
      navigate('Explore');
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  const UserInfo = () => (
    <View style={styles.userInfoContainer}>
      <TouchableOpacity
        onPress={() => {
          token
            ? navigate('Signup', {
                screen: 'Profile',
                emailId: emailId,
                display_name: name,
                mobile_number: mobileNumber,
              })
            : toggleLoginModal();
        }}
        activeOpacity={0.8}
        style={styles.avatarContainer}
      >
        <CustomText style={styles.avatarText}>
          {name ? name?.charAt(0) : 'U'}
        </CustomText>
      </TouchableOpacity>
      <View>
        <CustomText style={styles.userName}>{name ? name : 'User'}</CustomText>
        <CustomText style={styles.userEmail}>
          {emailId ? emailId : 'user@gmail.com'}
        </CustomText>
      </View>
    </View>
  );

  const IconTextRow = ({ iconName, text, onPress }: any) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.iconTextRow}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
        <View style={styles.iconContainer}>
          <SvgXml
            xml={handleSvgIcon({ iconColor: Colors.White, iconName })}
            width={screenWidth * 0.052}
            height={screenWidth * 0.052}
          />
        </View>
        <CustomText style={styles.rowText}>{text}</CustomText>
      </View>
      <SvgXml
        xml={handleSvgIcon({ iconColor: Colors.Primary, iconName: Right })}
        width={screenWidth * 0.04}
        height={screenWidth * 0.04}
      />
    </TouchableOpacity>
  );

  return (
    <Wrapper>
      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        <View style={styles.container}>
          <UserInfo />

          <IconTextRow
            iconName={Calendar}
            text="My Bookings"
            onPress={() => {
              token ? navigate('MyBookings') : toggleLoginModal();
            }}
          />
          <IconTextRow
            iconName={OrderIcon}
            text="Order History"
            onPress={() => {
              token ? navigate('MyOrders') : toggleLoginModal();
            }}
          />
          {vendorError ? (
            <IconTextRow iconName={Vendor} text={vendorError} onPress={() => setStatusRetry(value => value + 1)} />
          ) : isVendor ? (
            <IconTextRow
              iconName={Vendor}
              text="Vendor Dashboard"
              onPress={() => {
                token ? navigate('VendorDashboard') : toggleLoginModal();
              }}
            />
          ) : (
            <IconTextRow
              iconName={ListBusiness}
              text="List Your Business"
              onPress={() => {
                token ? navigate('BusinessListing') : toggleLoginModal();
              }}
            />
          )}
          <IconTextRow
            iconName={Chat}
            text="Connect"
            onPress={() => {
              token ? navigate('Connect') : toggleLoginModal();
            }}
          />
          <IconTextRow
            iconName={Career}
            text="Career"
            onPress={() => {
              token ? navigate('Career') : toggleLoginModal();
            }}
          />
          <IconTextRow
            iconName={About}
            text="About Us"
            onPress={() => {
              navigate('AboutUs', {
                title: 'About Us',
                url: 'https://indoretalk.com/about-us.html',
              });
            }}
          />
          <IconTextRow
            iconName={Terms}
            text="Terms of Use"
            onPress={() => {
              navigate('AboutUs', {
                title: 'Terms of Use',
                url: 'https://indoretalk.com/terms-of-use.html',
              });
            }}
          />
          <IconTextRow
            iconName={Privacy}
            text="Privacy Policy"
            onPress={() => {
              navigate('AboutUs', {
                title: 'Privacy Policy',
                url: 'https://indoretalk.com/privacy-policy.html',
              });
            }}
          />
          <IconTextRow
            iconName={Delete}
            text="Delete Account"
            onPress={() => navigate('DeleteAccount')}
          />
          <IconTextRow
            iconName={Help}
            text="Help"
            onPress={() =>
              Linking.openURL(`whatsapp://send?phone=919009048480`)
            }
          />
          <IconTextRow
            iconName={Logout}
            text={token ? 'Logout' : 'Login/Signup'}
            onPress={() => {
              token ? toggleLogoutModal() : replace('Login');
            }}
          />
        </View>
      </ScrollView>

      {logoutModalVisible && (
        <LogoutModal
          modalVisible={logoutModalVisible}
          onPress={toggleLogoutModal}
        />
      )}
      {loginModalVisible && (
        <LoginModal
          modalVisible={loginModalVisible}
          onPress={toggleLoginModal}
        />
      )}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '92%',
    alignSelf: 'center',
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    marginTop: screenWidth * 0.1,
    paddingBottom: screenWidth * 0.04,
  },
  avatarContainer: {
    width: screenWidth * 0.18,
    height: screenWidth * 0.18,
    backgroundColor: Colors.Black_80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
    borderWidth: 0.6,
    borderColor: Colors.Primary,
  },
  avatarText: {
    fontFamily: Medium,
    fontSize: fontSize.h36,
    marginLeft: 2.5,
    textTransform: 'capitalize',
    marginTop: 5,
  },
  userName: {
    fontFamily: SemiBold,
    fontSize: fontSize.h18,
    textTransform: 'capitalize',
  },
  userEmail: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
  },
  iconTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: screenWidth * 0.05,
  },
  iconContainer: {
    width: screenWidth * 0.085,
    height: screenWidth * 0.085,
    backgroundColor: Colors.Primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
  },
  rowText: {
    fontFamily: Medium,
    fontSize: fontSize.h16,
  },
});

export default More;
