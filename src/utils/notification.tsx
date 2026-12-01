import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import { navigate, navigationRef, resetAndNavigate } from './navigationUtils';
import { extractTypeAndIdLive } from './globle';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';


const handleDeepLink = async (event: any, deepLinkType: string) => {
  if (navigationRef.getCurrentRoute()?.name === 'ExploreDetail') return;
  const { url } = event;

  if (!url) {
    // handleNoUrlCase(deepLinkType)
    return;
  }
  /* console.log(url) */
  const { type, id } = extractTypeAndIdLive(url);
  switch (type) {
    case 'explore':
      handleExploreCase(deepLinkType, id);
      break;
    case 'event':
      handleEventsCase(deepLinkType, id);
      break;
    case 'listing':
      handleListingCase(deepLinkType, id);
      break;
    default:
      handleDefaultCase(deepLinkType);
      break;
  }
};

const handleNoUrlCase = (deepLinkType: string) => {
  if (deepLinkType !== 'RESUME') {
    resetAndNavigate('BottomTab');
  }
};

const handleExploreCase = (deepLinkType: string, id: any) => {
  if (deepLinkType !== 'RESUME') {
    resetAndNavigate('BottomTab');
  }
  navigate('ExploreDetail', { id });
};

const handleEventsCase = (deepLinkType: string, id: any) => {
  if (deepLinkType !== 'RESUME') {
    resetAndNavigate('BottomTab');
  }
  navigate('EventDetail', { id });
};

const handleListingCase = (deepLinkType: string, id: any) => {
  if (deepLinkType !== 'RESUME') {
    resetAndNavigate('BottomTab');
  }
  navigate('ListingDetail', { id });
};

const handleDefaultCase = (deepLinkType: string) => {
  if (deepLinkType !== 'RESUME') {
    resetAndNavigate('BottomTab');
  }
};


const handleNotifee = async (remoteMessage: any) => {
  return await notifee.displayNotification({
    title: remoteMessage?.notification?.title,
    body: remoteMessage?.notification?.body,
    android: {
      channelId: 'default',
      importance: AndroidImportance.HIGH,
    },
  });
}

export async function requestUserPermission() {
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      // console.log('Authorization status:', authStatus);
      await getToken();
    }
  } catch (error) {
    // console.error('Error requesting permission:', error);
  }
}

const getToken = async () => {
  try {
    let fcmToken = await AsyncStorage.getItem('fcmToken');
    // console.log(fcmToken, 'old fcm token');

    if (!fcmToken) {
      const newFcmToken = await messaging().getToken();
      if (newFcmToken) {
        // console.log(newFcmToken, 'the new generated token');
        await AsyncStorage.setItem('fcmToken', newFcmToken);
      }
    }
  } catch (error) {
  }
};


export const notificationListener = async () => {
  try {
    messaging().onNotificationOpenedApp(async remoteMessage => {
      // console.log(remoteMessage,'remoteMessage')
      const deepLinkType = "CLOSE";
      const url: any = remoteMessage?.data?.link;
      handleDeepLink({ url }, deepLinkType)
    });

    let hasHandledNotification = false;
    // console.log(hasHandledNotification, 'hasHandledNotification')

    messaging().onMessage(async remoteMessage => {
      if (hasHandledNotification) return;
      if (remoteMessage) {
        handleNotifee(remoteMessage);
        hasHandledNotification = true;
        notifee.onForegroundEvent(({ type, detail }) => {
          if (type === EventType.PRESS) {
            const url = remoteMessage?.data?.link;
            const deepLinkType = 'CLOSE';
            if (url) {
              handleDeepLink({ url }, deepLinkType);
              hasHandledNotification = false;
            }
          }


        });
      }
    });

    const initialNotification = await messaging().getInitialNotification();
    // console.log(initialNotification,'initialNotification')
    if (initialNotification) {
      const deepLinkType = "CLOSE";
      const url: any = initialNotification?.data?.link;
      setTimeout(() => {
        handleDeepLink({ url }, deepLinkType)
      }, 1500);
    }
  } catch (error) {
    console.error('Error setting up notification listener:', error);
  }
};
