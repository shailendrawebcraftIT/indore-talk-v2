import React, { FC, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { SvgXml } from 'react-native-svg';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import CustomText from '@components/globle/CustomText';
import CustomTextInput from '@components/globle/CustomTextInput';
import { getPaymentErrorMessage } from '@utils/paymentErrorMessage';
import EmptyData from '@components/globle/EmptyData';
import { checkoutDebug, checkoutDebugError } from '@utils/checkoutDebug';
import ProductCard from '@components/listing/ProductCard';
import CheckoutBar from '@components/listing/CheckoutBar';
import DateSelector from '@components/listing/DateSelector';
import CustomDropdown from '@components/ui/Dropdown';
import useCart from '@utils/useCart';
import useStorage from '@utils/useStorage';
import {
  buildDeliveryAddress,
  buildOrderPayload,
  buildRazorpayOptions,
  buildVerifyPayload,
  DELIVERY_ADDRESS_MAX_LENGTH,
  getCheckoutError,
  getDeliveryAddressError,
  getFailedPaymentIds,
  getSavedDeliveryAddress,
  isPaymentVerified,
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_SUCCESS,
  saveDeliveryAddress,
  submitCheckout,
  verifyOrderPayment,
} from '@features/checkoutService';
import { goBack, openOrdersAfterPayment } from '@utils/navigationUtils';
import { getDayAndMonth, getNextDates, handleSvgIcon } from '@utils/globle';
import { Location, Notification } from '@assets/icons/svg';
import { Colors } from '@constants/Colors';
import { TimeSlotData } from '@constants/Data';
import {
  fontSize,
  Medium,
  screenHeight,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
// @ts-ignore
import RazorpayCheckout from 'react-native-razorpay';
import Toast from 'react-native-toast-message';

const Cart: FC = () => {
  // @ts-ignore
  const { params } = useRoute<{ params: { businessId?: any } }>();
  const { profile, name, emailId, mobileNumber } = useStorage();
  // Same cart the listing screen uses - no duplicate state.
  const {
    cartItems,
    totalCount,
    totalAmount,
    incrementItem,
    decrementItem,
    removeItem,
    selectedService,
    clearCart,
  } = useCart(params?.businessId);

  // Services are booked for a date, products are not.
  const [serviceDate, setServiceDate] = useState<string>(
    () => getNextDates(1)[0],
  );
  const [serviceTime, setServiceTime] = useState<string>('');
  // Products are delivered, so they are the only ones asking for an address.
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    checkoutDebug('Cart opened - booking logs enabled', {});
  }, []);

  // The address of the last order starts the next one off, so a returning user
  // only has to check it. Anything already typed wins over the saved one.
  useEffect(() => {
    let active = true;
    getSavedDeliveryAddress().then(saved => {
      if (active && saved) {
        setDeliveryAddress(current => current || saved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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

  // Razorpay, same flow the event booking uses (see EventProceed).
  const handlePayment = (checkout: any) => {
    const options = buildRazorpayOptions({
      checkout,
      name: name,
      email: emailId,
      mobile: mobileNumber,
      themeColor: Colors.Background,
    });
    checkoutDebug('payment options', { amount: options?.amount, currency: options?.currency, order_id: options?.order_id });
    // Nothing to charge means the checkout never priced the cart.
    if (!options?.amount) {
      checkoutDebug('payment blocked: missing amount', checkout);
      Toast.show({
        type: 'normalToast',
        props: { msg: 'Order amount is not available. Please try again.' },
      });
      return;
    }
    // console.log('< ----- razorpay options ------ >', options);

    RazorpayCheckout.open(options)
      .then((res: any) => {
        checkoutDebug('Razorpay success', res);
        verifyPayment({
          checkout,
          payment: res,
          status: PAYMENT_STATUS_SUCCESS,
        });
      })
      .catch((error: any) => {
        checkoutDebugError('Razorpay failed', error);
        // The order is still pending on the backend, so a dropped payment is
        // reported too - only then is it closed as failed.
        verifyPayment({
          checkout,
          payment: getFailedPaymentIds(error),
          status: PAYMENT_STATUS_FAILED,
          message: getPaymentErrorMessage(error),
        });
      });
  };

  // product/order/verify - the backend re-checks the Razorpay signature and
  // settles the order, so the cart is only cleared once it answers success.
  const verifyPayment = async ({ checkout, payment, status, message }: any) => {
    const params = buildVerifyPayload({
      checkout,
      payment,
      status,
      user_id: profile?.id,
      login_type: profile?.social_provider?.login_type,
    });
    checkoutDebug('verification request', params);

    setLoading(true);
    try {
      const response = await verifyOrderPayment(params);
      checkoutDebug('verification result', { response, verified: isPaymentVerified(response), paymentStatus: status });

      if (status === PAYMENT_STATUS_SUCCESS && isPaymentVerified(response)) {
        // The tab is read before the cart is emptied - clearCart drops the
        // selected service with it.
        const orderTab = selectedService ? 'Services' : 'Products';
        clearCart();
        Toast.show({
          type: 'successToast',
          props: { msg: 'Order placed successfully.' },
        });
        // Cart is left behind, so the order history is what back returns to
        // the listing from.
        openOrdersAfterPayment(orderTab);
        return;
      }
      Toast.show({
        type: 'normalToast',
        props: { msg: message || 'Payment could not be verified.' },
      });
    } catch (error: any) {
      checkoutDebugError('verification failed', error);
      Toast.show({
        type: 'normalToast',
        props: { msg: message || getCheckoutError(error) },
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    checkoutDebug('place order pressed', { businessId: params?.businessId, isService: !!selectedService, itemCount: cartItems?.length, serviceDate, serviceTime, hasUser: !!profile?.id, login_type: profile?.social_provider?.login_type });
    // A service is booked for a slot, so the date and the time are both needed
    // before the order can be placed.
    if (selectedService && (!serviceDate || !serviceTime)) {
      checkoutDebug('validation blocked: missing date or slot', { serviceDate, serviceTime });
      Toast.show({
        type: 'normalToast',
        props: {
          msg: !serviceDate
            ? 'Please select a booking date.'
            : 'Please select a time slot.',
        },
      });
      return;
    }

    // Delivery address is optional; validate it only when provided.
    const addressError = selectedService
      ? ''
      : getDeliveryAddressError(deliveryAddress);
    if (addressError) {
      checkoutDebug('validation blocked', { reason: addressError });
      Toast.show({ type: 'normalToast', props: { msg: addressError } });
      return;
    }

    const payload = buildOrderPayload({
      businessId: params?.businessId,
      user_id: profile?.id,
      login_type: profile?.social_provider?.login_type,
      name: name,
      mobile: mobileNumber,
      email: emailId,
      cartItems,
      serviceDate: selectedService ? serviceDate : undefined,
      serviceTime: selectedService ? serviceTime : undefined,
      // A service is carried out by the business, so it carries no address.
      deliveryAddress: selectedService
        ? undefined
        : buildDeliveryAddress(deliveryAddress),
    });
    if (!payload) {
      checkoutDebug('checkout blocked: empty cart', { itemCount: cartItems?.length });
      return;
    }
    checkoutDebug('checkout payload', payload);

    setLoading(true);
    try {
      const response = await submitCheckout(payload);
      // console.log('< ----- checkout response ------ >', response);
      if (!selectedService) {
        saveDeliveryAddress(deliveryAddress);
      }
      handlePayment(response);
    } catch (error: any) {
      checkoutDebugError('checkout failed', error);
      Toast.show({
        type: 'normalToast',
        props: { msg: getCheckoutError(error) },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNotification = () => {
    // Notifications screen is not available yet.
    Toast.show({
      type: 'normalToast',
      props: { msg: 'Notifications will be available soon.' },
    });
  };

  const header = (
    <CustomHeader
      title="Checkout"
      left={true}
      onBack={goBack}
      right={true}
      right1={true}
      rightIcon1={Notification}
      onPressRight1={handleNotification}
    />
  );

  if (!cartItems?.length) {
    return (
      <Wrapper>
        {header}
        <EmptyData />
      </Wrapper>
    );
  }

  // Service bar shows the booking slot under the amount.
  const { dayName, dayNumber, monthName } = getDayAndMonth(serviceDate);
  const serviceSlotLabel = `${dayName}, ${dayNumber} ${monthName}${
    serviceTime ? ` • ${serviceTime}` : ''
  }`;

  return (
    <Wrapper>
      {header}
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.infoContainer}>
          {cartItems?.map((entry: any) => (
            <ProductCard
              key={entry?.item?.cartKey || entry?.item?.id}
              item={entry?.item}
              quantity={entry?.quantity}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              onRemove={removeItem}
            />
          ))}

          <View style={styles.summaryContainer}>
            <CustomText style={styles.summaryText}>
              {selectedService
                ? '1 Service'
                : `${totalCount} Item${totalCount > 1 ? 's' : ''}`}
            </CustomText>
            <CustomText style={styles.summaryTotal}>
              {`Cart Total ₹${totalAmount}`}
            </CustomText>
          </View>

          {/* A service is booked for a date and a time slot, a product order
              is delivered to an address. */}
          {selectedService ? (
            <>
              <DateSelector
                selectedDate={serviceDate}
                onSelect={setServiceDate}
              />

              <View style={styles.slotContainer}>
                <CustomText style={styles.sectionTitle}>Time Slots</CustomText>
                <CustomDropdown
                  items={TimeSlotData}
                  label="Select Time"
                  placeholder="Select Time Slot"
                  onSelect={setServiceTime}
                />
              </View>
            </>
          ) : (
            <>
              <View style={styles.addressHeader}>
                <SvgXml
                  xml={handleSvgIcon({
                    iconColor: Colors.White,
                    iconName: Location,
                  })}
                  width={screenWidth * 0.045}
                  height={screenWidth * 0.045}
                />
                <CustomText style={styles.addressTitle}>
                  Delivery address
                </CustomText>
              </View>
              <CustomTextInput
                label="Address"
                required={false}
                value={deliveryAddress}
                onChangeText={setDeliveryAddress}
                placeholder="House / flat no., area, landmark, city"
                multiline={true}
                maxLength={DELIVERY_ADDRESS_MAX_LENGTH}
              />
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.footerContainer}>
        <View style={styles.buttonContainer}>
          {loading ? (
            <View
              style={[
                styles.loadingContainer,
                !!selectedService && styles.loadingContainerTall,
              ]}
            >
              <ActivityIndicator size="small" color={Colors.White} />
            </View>
          ) : (
            <CheckoutBar
              leftText={`₹${totalAmount}`}
              subText={selectedService ? serviceSlotLabel : undefined}
              rightText="Place Order"
              onPress={handlePlaceOrder}
            />
          )}
        </View>
      </View>
    </Wrapper>
  );
};

export default Cart;

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom:
      screenWidth * 0.16 +
      (screenHeight >= 700 ? screenWidth * 0.14 : screenWidth * 0.06),
  },
  infoContainer: {
    width: '92%',
    alignSelf: 'center',
    marginVertical: screenWidth * 0.02,
  },
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: screenWidth * 0.04,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Black_60,
  },
  summaryText: {
    fontSize: fontSize.h15,
    fontFamily: Medium,
    color: Colors.White,
  },
  summaryTotal: {
    fontSize: fontSize.h15,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  sectionTitle: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  slotContainer: {
    marginTop: screenWidth * 0.06,
    gap: screenWidth * 0.05,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.02,
    marginTop: screenWidth * 0.05,
    // The input carries a floating label, so the header keeps clear of it.
    marginBottom: screenWidth * 0.05,
  },
  addressTitle: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: Colors.White,
  },
  loadingContainer: {
    width: '100%',
    height: screenWidth * 0.12,
    backgroundColor: Colors.Primary,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainerTall: {
    height: screenWidth * 0.16,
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
    marginBottom: screenHeight >= 700 ? screenWidth * 0.14 : screenWidth * 0.06,
  },
});
