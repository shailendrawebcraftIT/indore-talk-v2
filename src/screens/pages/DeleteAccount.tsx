import {
  BackHandler,
  Linking,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {goBack} from '@utils/navigationUtils';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import {fontSize, Medium, Regular, screenWidth} from '@constants/Scaling';
import {Colors} from '@constants/Colors';
import CustomButton from '@components/globle/CustomButton';
import AccountDeleteModal from '@components/globle/AccountDeleteModal';
import useStorage from '@utils/useStorage';

const DeleteAccount = () => {
  const {token, profile} = useStorage();
  const [logoutModalVisible, setLogoutModalVisible] = useState<boolean>(false);
  const toggleLogoutModal = () => {
    setLogoutModalVisible(!logoutModalVisible);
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
      <CustomHeader title="Delete Account" left={true} onBack={goBack} />
      <View style={styles.container}>
        <Text style={styles.header}>Important Information</Text>
        <View style={styles.listContainer}>
          <View style={styles.listItemContainer}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.listItem}>
              We're sorry to see you go! We wanted to take a moment to thank you
              for being a part of Indore Talk community. If there's anything we
              can do to improve your experience in the future or if you have any
              feedback for us, feel free to reach out us
              <Text
                onPress={() =>
                  Linking.openURL('mailto:feedback@indoretalk.com.')
                }
                style={{
                  color: Colors.Primary,
                }}>
                {' '}
                feedback@indoretalk.com.
              </Text>
            </Text>
          </View>
          <View style={styles.listItemContainer}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.listItem}>
              Deleting your account will also remove all related data associated
              with your account on Indore Talk App.
            </Text>
          </View>
        </View>
        <CustomButton
          disabled={token ? false : true}
          onPress={toggleLogoutModal}
          title="Delete Account"
          style={{
            width: '100%',
            height: screenWidth * 0.1,
            backgroundColor: Colors.Primary,
            marginTop: screenWidth * 0.08,
            position: 'absolute',
            bottom: Platform.OS == 'android' ? screenWidth * 0.04 : 0,
          }}
          textStyle={{
            fontSize: fontSize.h16,
          }}
        />
      </View>

      {logoutModalVisible && (
        <AccountDeleteModal
          modalVisible={logoutModalVisible}
          onPress={toggleLogoutModal}
        />
      )}
    </Wrapper>
  );
};

export default DeleteAccount;

const styles = StyleSheet.create({
  container: {
    width: '92%',
    alignSelf: 'center',
    flex: 1,
  },
  header: {
    fontSize: fontSize.h16,
    marginBottom: screenWidth * 0.04,
    color: Colors.White,
    fontFamily: Medium,
    opacity: 0.8,
  },
  listContainer: {
    marginLeft: screenWidth * 0.03,
  },
  listItemContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: screenWidth * 0.02,
    gap: 10,
  },
  bullet: {
    fontSize: fontSize.h16,
    color: Colors.White,
    fontFamily: Regular,
    opacity: 0.8,
  },
  listItem: {
    fontSize: fontSize.h12,
    color: Colors.White,
    fontFamily: Regular,
    flex: 1,
    opacity: 0.8,
  },
});
