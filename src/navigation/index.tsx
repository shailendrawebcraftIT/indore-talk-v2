import React from 'react';
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Splash from '@screens/auth/Splash';
import { navigationRef, resetToLinkedDetail } from '@utils/navigationUtils';
import { extractTypeAndIdLive } from '@utils/globle';
import Onboarding from '@screens/auth/Onboarding';
import Login from '@screens/auth/Login';
import OtpVerify from '@screens/auth/OtpVerify';
import BottomTabNavigator from './BottomBar';
import Signup from '@screens/auth/Signup';
import ExploreDetail from '@screens/pages/ExploreDetail';
import ListingDetail from '@screens/pages/ListingDetail';
import EventDetail from '@screens/pages/EventDetail';
import EventProceed from '@screens/pages/EventProceed';
import ViewTicket from '@screens/pages/ViewTicket';
import SearchScreen from '@screens/pages/SearchScreen';
import DeleteAccount from '@screens/pages/DeleteAccount';
import BusinessListing from '@screens/pages/BusinessListing';
import MyBookings from '@screens/pages/MyBookings';
import Connect from '@screens/pages/Connect';
import Career from '@screens/pages/Career';
import AboutUs from '@screens/pages/AboutUs';
import TicketHistory from '@screens/pages/TicketHistory';
import Cart from '@screens/pages/Cart';
import MyOrders from '@screens/pages/MyOrders';
import VendorDashboard from '@screens/vendor/VendorDashboard';
import MyProducts from '@screens/vendor/MyProducts';
import MyServices from '@screens/vendor/MyServices';
import AddProduct from '@screens/vendor/AddProduct';
import AddService from '@screens/vendor/AddService';
import OrderHistory from '@screens/vendor/OrderHistory';
import BookingHistory from '@screens/vendor/BookingHistory';

const Stack = createNativeStackNavigator();

const linking = {
  prefixes: ['https://app.indoretalk.com'],
  config: { screens: { ExploreDetail: 'home/explore/:id' } },
  getInitialURL: async () => null,
  subscribe: (_listener: (url: string) => void) => {
    const subscription = Linking.addEventListener('url', async ({ url }) => {
      if (!navigationRef.isReady() || navigationRef.getCurrentRoute()?.name === 'Splash') return;
      const id = url.match(/\/home\/explore\/([^/?#]+)/)?.[1];
      if (id) {
        const token = await AsyncStorage.getItem('access_token');
        resetToLinkedDetail('ExploreDetail', decodeURIComponent(id), !!token);
        return;
      }
      const { type, id: otherId } = extractTypeAndIdLive(url);
      if (type === 'event' || type === 'listing') {
        const token = await AsyncStorage.getItem('access_token');
        resetToLinkedDetail(type === 'event' ? 'EventDetail' : 'ListingDetail', otherId, !!token);
      }
    });
    return () => subscription.remove();
  },
};

const Navigation = () => {
  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, }} initialRouteName='Splash'>
        <Stack.Screen name="Splash" component={Splash} />
        <Stack.Screen name="Onboarding" component={Onboarding} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="OtpVerify" component={OtpVerify} />
        <Stack.Screen name="Signup" component={Signup} />
        <Stack.Screen name="BottomTab" component={BottomTabNavigator} />
        <Stack.Screen name="ExploreDetail" component={ExploreDetail} />
        <Stack.Screen name="ListingDetail" component={ListingDetail} />
        <Stack.Screen name="EventDetail" component={EventDetail} />
        <Stack.Screen name="EventProceed" component={EventProceed} />
        <Stack.Screen name="ViewTicket" component={ViewTicket} />
        <Stack.Screen name="SearchScreen" component={SearchScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccount} />
        <Stack.Screen name="BusinessListing" component={BusinessListing} />
        <Stack.Screen name="MyBookings" component={MyBookings} />
        <Stack.Screen name="Connect" component={Connect} />
        <Stack.Screen name="Career" component={Career} />
        <Stack.Screen name="AboutUs" component={AboutUs} />
        <Stack.Screen name="TicketHistory" component={TicketHistory} />
        <Stack.Screen name="Cart" component={Cart} />
        <Stack.Screen name="MyOrders" component={MyOrders} />
        <Stack.Screen name="VendorDashboard" component={VendorDashboard} />
        <Stack.Screen name="MyProducts" component={MyProducts} />
        <Stack.Screen name="MyServices" component={MyServices} />
        <Stack.Screen name="AddProduct" component={AddProduct} />
        <Stack.Screen name="AddService" component={AddService} />
        <Stack.Screen name="OrderHistory" component={OrderHistory} />
        <Stack.Screen name="BookingHistory" component={BookingHistory} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
export default Navigation;
