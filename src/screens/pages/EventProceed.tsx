import React, {FC, memo, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import {goBack, navigate} from '@utils/navigationUtils';
import CustomText from '@components/globle/CustomText';
import {G, SvgXml} from 'react-native-svg';
import {Calendar, Down, Language, Location, Time, Up} from '@assets/icons/svg';
import {calculateTaxes, formatDateTime, handleSvgIcon} from '@utils/globle';
import {
  fontSize,
  SemiBold,
  screenWidth,
  Regular,
  Medium,
  screenHeight,
} from '@constants/Scaling';
import {Colors} from '@constants/Colors';
import useStorage from '@utils/useStorage';
import CustomButton from '@components/globle/CustomButton';
import {RAZORPAY_KEY} from '@utils/urls';
import PaymentModal from '@components/ui/PaymentModal';
// @ts-ignore
import RazorpayCheckout from 'react-native-razorpay';
import Swiper from '@components/events/Swiper';
import axiosInstance from '@features/apiConfig';
import Toast from 'react-native-toast-message';

interface RoutProps {
  params: {
    item: any;
    ticketData: any;
    eventDate: any;
  };
}
interface InfoRowProps {
  icon: React.ReactNode;
  color: string;
  text: string;
  style?: object;
  size?: number;
  item?: any;
}

const EventProceed: FC = () => {
  // @ts-ignore
  const route = useRoute<RoutProps>();
  const {item, ticketData, eventDate} = route?.params;
  const {token, profile, mobileNumber, name, emailId} = useStorage();
  const [loading, setLoading] = useState<boolean>(false);
  const [paymentModalVisible, setPaymentModalVisible] =
    useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(true);
  const [isTaxVisible, setIsTaxVisible] = useState<boolean>(false);
  const togglePaymentModal = () => setPaymentModalVisible(prev => !prev);
  const toggleTaxVisible = () => setIsTaxVisible(prev => !prev);
  const taxData = useMemo(() => JSON.parse(item?.tax), [item]);
  const filteredTickets = ticketData.filter(
    (ticket: any) => ticket?.buySeats > 0,
  );
  const {totalAmount, totalTax, percentTax, fixedTax} = useMemo(
    () => calculateTaxes(filteredTickets, taxData),
    [filteredTickets, taxData],
  );
  const {formattedDate: startDate, formattedTime: startTimeFormatted} =
    formatDateTime(item?.start_time);
  const {formattedDate: endDate, formattedTime: endTimeFormatted} =
    formatDateTime(item?.expiration_time);

  const managePayment = (data: any) => {
    var options = {
      description: 'Indore Talk',
      image: require('@assets/images/splash_logo.png'),
      currency: data?.order?.currency,
      key: RAZORPAY_KEY,
      amount: data?.order?.amount,
      name: data?.name,
      order_id: data?.order?.id,
      prefill: {
        email: data?.email,
        contact: data?.mobile,
        name: data?.name,
      },
      theme: {color: Colors.Background},
    };

    RazorpayCheckout.open(options)
      .then((res: any) => {
        if (res?.razorpay_payment_id) {
          setLoading(true);
          handleSuccessPayment({res, data, status: 'success'});
        } else {
           setLoading(true);
          handleSuccessPayment({res, data, status: 'failed'});
        }
        // console.log('res, ', res)
      })
      .catch((error: any) => {
        // console.log(`Error: ${error?.code} | ${error?.description}`);
      });
  };

  const handlePayment = async () => {
    setLoading(true);
    const validateFields = () => {
      const isNameEmpty = !name;
      const isEmailInvalid = !emailId;
      const isMobileInvalid = !mobileNumber;
      if (isNameEmpty || isEmailInvalid || isMobileInvalid) {
        return 'Please complete your profile before booking the event.';
      }
    };
    const validationError = validateFields();
    if (validationError) {
      Toast.show({
        type: 'normalToast',
        props: {msg: validationError},
      });
      setLoading(false);
      return;
    }

    const params = {
      user_id: profile?.id,
      event_id: item?.id,
      status: 'pending',
      login_type: profile?.social_provider?.login_type,
      name: name,
      mobile: mobileNumber,
      email: emailId,
      currency: 'INR',
      payment_type: 'razorpay',
      event_ticket_details: JSON.stringify(filteredTickets),
      amount: totalAmount + totalTax,
      ...(item?.event_ticket_type === 'recurring' ? {event_date: eventDate} : {}),
    };
    /* console.log('< ----- pay payload ------ >', params); */
    try {
      const response = await axiosInstance.post('pay', params);
      if (response?.status === 200) {
        managePayment(response?.data);
      }
      /* console.log('< ----- pay status response ------ >', response); */
    } catch (error: any) {
      console.error('Payment failed:', JSON.stringify(error?.response));
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessPayment = async ({res, data, status}: any) => {
    const params = {
      user_id: profile?.id,
      status: status,
      login_type: profile?.social_provider?.login_type,
      booking_id: data?.id,
      razorpayPaymentId: res?.razorpay_payment_id,
      razorpayOrderId: res?.razorpay_order_id,
      razorpaySignature: res?.razorpay_signature,
    };
    // console.log('< ----- payment status payload ------ >', params);

    try {
      const response = await axiosInstance.post('payment-success', params);
      // console.log('< ----- payment status response ------ >', response?.data);

      if (response?.data?.status === 'success') {
        setIsSuccess(true);
        setTimeout(() => {
          togglePaymentModal();
        }, 500);
      } else {
        setIsSuccess(false);
        setTimeout(() => {
          togglePaymentModal();
        }, 500);
      }
    } catch (error: any) {
      /* console.log('payment-success failed:', error?.response); */
      setIsSuccess(false);
      setTimeout(() => {
        togglePaymentModal();
      }, 500);
    }
  };

  const InfoRow = memo(
    ({icon, color, text, style, size, item}: InfoRowProps) => (
      <View style={styles.infoRow}>
        <SvgXml
          xml={handleSvgIcon({
            iconColor: color,
            iconName: icon,
            iconStroke: Colors.White,
          })}
          width={size}
          height={size}
        />
        <CustomText style={style}>
          {text}
          {'  '}
          {icon === Location && item?.map_url && (
            <Text
              onPress={() => Linking.openURL(item?.map_url)}
              style={styles.mapLinkText}>
              View on map
            </Text>
          )}
        </CustomText>
      </View>
    ),
  );

  return (
    <Wrapper>
      <CustomHeader title="Buy Ticket" left onBack={goBack} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 100}}>
        <View style={{width: '92%', alignSelf: 'center'}}>
          <Swiper item={item} />
        </View>
        <View style={styles.infoContainer}>
          <CustomText style={styles.businessName}>{item?.heading}</CustomText>
          <View style={styles.infoRowContainer}>
            <InfoRow
              icon={Calendar}
              color={Colors.Primary}
              text={
                startDate === endDate ? startDate : `${startDate} - ${endDate}`
              }
              style={styles.dateStyle}
              size={screenWidth * 0.05}
            />
            <InfoRow
              icon={Time}
              color={Colors.Primary}
              text={`${startTimeFormatted} - ${endTimeFormatted}`}
              style={styles.dateStyle}
              size={screenWidth * 0.05}
            />
            {item?.language && (
              <InfoRow
                icon={Language}
                color={Colors.Primary}
                text={item?.language}
                style={styles.dateStyle}
                size={screenWidth * 0.05}
              />
            )}
            {item?.addressevent && (
              <InfoRow
                icon={Location}
                color={Colors.Primary}
                text={item?.addressevent}
                style={styles.addressStyle}
                size={screenWidth * 0.05}
                item={item}
              />
            )}
          </View>
          <View style={styles.separator} />
          {item?.event_ticket_type === 'recurring' &&
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: screenWidth * 0.03,
            }}>
            <Text
              style={{
                fontFamily: Regular,
                fontSize: fontSize.h14,
                color: Colors.White,
              }}>
              Event Date :{' '}
            </Text>
            <Text
              style={{
                fontFamily: SemiBold,
                fontSize: fontSize.h16,
                color: Colors.White,
              }}>
              {new Date(eventDate).toDateString()}
            </Text>
          </View>
}
          <View style={styles.ticketContainer}>
            {filteredTickets?.map((ticket: any, index: number) => (
              <View key={index} style={styles.ticketItemContainer}>
                <View style={styles.ticketInfo}>
                  <CustomText style={styles.ticketPrice}>
                    {ticket?.ticketname}
                  </CustomText>
                  <CustomText style={styles.ticketName}>
                    {ticket?.buySeats} Ticket
                  </CustomText>
                </View>
                <CustomText style={styles.ticketPrice}>
                  ₹{ticket?.totalAmount}
                </CustomText>
              </View>
            ))}

            <View style={styles.taxContainer}>
              <View>
                <View
                  style={[
                    styles.taxHeader,
                    {
                      width: '100%',
                    },
                  ]}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={toggleTaxVisible}
                    style={styles.taxTouchableOpacity}>
                    <CustomText style={styles.ticketPrice}>
                      Taxes & Fees
                    </CustomText>
                    <SvgXml
                      xml={handleSvgIcon({
                        iconColor: Colors.White,
                        iconName: isTaxVisible ? Up : Down,
                        iconStroke: Colors.White,
                      })}
                      width={screenWidth * 0.04}
                      height={screenWidth * 0.04}
                    />
                  </TouchableOpacity>
                  <CustomText style={styles.ticketPrice}>
                    ₹{totalTax}
                  </CustomText>
                </View>

                {isTaxVisible && (
                  <View>
                    {taxData?.map((ele: any) => (
                      <View key={ele.taxtype} style={styles.taxDetail}>
                        <CustomText style={styles.taxPrice}>
                          {ele.taxtype}
                          {ele?.valuetype === 'percent' && `@${ele?.value}%`}
                        </CustomText>
                        <CustomText style={styles.taxPrice}>
                          ₹
                          {ele?.valuetype === 'percent' ? percentTax : fixedTax}
                        </CustomText>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
            <View style={styles.totalContainer}>
              <CustomText style={styles.ticketPrice}>Total Amount</CustomText>
              <CustomText style={styles.ticketPrice}>
                ₹{totalAmount + totalTax}
              </CustomText>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footerContainer}>
        <View style={styles.buttonContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={Colors.White} size={fontSize.h22} />
            </View>
          ) : (
            <CustomButton
              title="Proceed to Pay"
              style={styles.proceedButton}
              textStyle={styles.proceedButtonText}
              onPress={handlePayment}
            />
          )}
        </View>
      </View>

        <PaymentModal
          modalVisible={paymentModalVisible}
          isSuccess={isSuccess}
          onPress={() => setPaymentModalVisible(false)}
          item={item}
          eventDate={item?.event_ticket_type === 'recurring' ? eventDate : undefined}
        />
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  infoContainer: {
    width: '92%',
    alignSelf: 'center',
    marginVertical: screenWidth * 0.03,
  },
  businessName: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    color: Colors.White,
    lineHeight: 25,
  },
  separator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    marginVertical: 5,
  },
  infoRowContainer: {
    marginVertical: 10,
    gap: screenWidth * 0.024,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateStyle: {
    color: Colors.White,
    fontSize: fontSize.h13,
    fontFamily: Regular,
    marginLeft: 5,
  },
  mapLinkText: {
    color: Colors.Primary,
    textDecorationLine: 'underline',
    fontFamily: Regular,
    fontSize: fontSize.h12,
  },
  ticketContainer: {
    marginVertical: screenWidth * 0.03,
    gap: 8,
    width: '100%',
  },
  ticketItemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    paddingBottom: 10,
    alignItems: 'center',
  },
  ticketInfo: {
    gap: 2,
  },
  ticketName: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: '#9A9A9A',
  },
  ticketPrice: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
  },
  taxPrice: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: '#9A9A9A',
    lineHeight: 18,
  },
  taxContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 5,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: screenWidth * 0.02,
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
  proceedButton: {
    width: '100%',
    backgroundColor: Colors.Primary,
    height: screenWidth * 0.1,
  },
  proceedButtonText: {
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
  taxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taxTouchableOpacity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addressStyle: {
    width: '90%',
    color: Colors.White,
    fontSize: fontSize.h13,
    fontFamily: Regular,
    marginLeft: 5,
  },
  taxDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
});

export default EventProceed;
