import React, {useEffect, useState} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {
  Alert,
  Dimensions,
  Linking,
  LogBox,
  PermissionsAndroid,
  Platform,
  StatusBar,
} from 'react-native';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import NetInfo from '@react-native-community/netinfo';
// @ts-ignore
import VersionCheck from 'react-native-version-check';
import { notificationListener, requestUserPermission } from '@utils/notification';
import { persistor, store } from '@features/store';
import { Colors } from '@constants/Colors';
import Navigation from '@navigation/index';
import toastConfig from './ToastConfig';
import InternetConnection from '@screens/auth/CheckNet';


LogBox.ignoreAllLogs();



const App = () => {
  const [isConnected, setIsConnected] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      // @ts-ignore
      setIsConnected(state?.isConnected);
    });

    return () => unsubscribe();
  }, []);

  const requestNotificationPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        // console.log(granted, 'granted')
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          // console.log('Notification permission granted');
          requestUserPermission();
          notificationListener();
        } else {
          // console.log('Notification permission denied');
          Alert.alert(
            'Notification Permission Required',
            'You have denied notification permission permanently. Please enable it in the app settings.',
            [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Go to Settings', onPress: () => Linking.openSettings()},
            ],
          );
        }
      } catch (err) {
        console.warn(err);
      }
    } else {
      // For iOS
      requestUserPermission();
      notificationListener();
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    const checkAppVersion = async () => {
      try {
        const latestVersion =
          Platform.OS === 'ios'
            ? await fetch(
                `https://play.google.com/store/apps/details?id=com.indoretalk.com`,
              )
                .then(r => r.json())
                .then(res => {
                  return res?.results[0]?.version;
                })
            : await VersionCheck.getLatestVersion({
                provider: 'playStore',
                packageName: 'com.indoretalk.com',
                ignoreErrors: true,
              });
        /* console.log(latestVersion, 'latestVersion'); */
        const currentVersion = VersionCheck.getCurrentVersion();
        /* console.log(currentVersion, 'currentVersion'); */

        if (latestVersion > currentVersion) {
          Alert.alert(
            'Update Required',
            'A new version of the app is available. Please update to continue using the app.',
            [
              {
                text: 'Update Now',
                onPress: () => {
                  Linking.openURL(
                    'https://play.google.com/store/apps/details?id=com.indoretalk.com',
                  );
                },
              },
            ],
            {cancelable: false},
          );
        } else {
          // App is up-to-date; proceed with the app
        }
      } catch (error) {
        // Handle error while checking app version
        // console.error('Error checking app version:', error);
      }
    };

    checkAppVersion();
  }, []);


  if (!isConnected) {
    return (
      <SafeAreaProvider>
        <InternetConnection />
      </SafeAreaProvider>
    );
  }
  return (
    <GestureHandlerRootView>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <StatusBar
              barStyle="light-content"
              backgroundColor={Colors.Background}
            />
            <Navigation />
           
          </PersistGate>
        </Provider>
          <Toast
              visibilityTime={3000}
              position="bottom"
              config={toastConfig}
              bottomOffset={0}
            />
      </SafeAreaProvider>
     
    </GestureHandlerRootView>
  );
};

export default App;
