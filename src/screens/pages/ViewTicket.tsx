import TicketQrCode from '@components/ui/TicketQrCode';
import React, { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import { Colors } from '@constants/Colors';
import CustomText from '@components/globle/CustomText';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import CustomButton from '@components/globle/CustomButton';
import { SvgXml } from 'react-native-svg';
import { calculateTaxes, formatDateTime, handleSvgIcon } from '@utils/globle';
import { Down, Share, Up } from '@assets/icons/svg';
import { returnToEventsAfterTicket } from '@utils/navigationUtils';
import useStorage from '@utils/useStorage';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import axiosInstance from '@features/apiConfig';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import EmptyData from '@components/globle/EmptyData';
import { getRecurringTicketDateLabel } from '@utils/eventTickets';

const ViewTicket: React.FC = () => {
  const { token, loginDate, profile } = useStorage();
  // @ts-ignore
  const route = useRoute<RoutProps>();
  const { item, eventDate } = route?.params;
  const [storeData, setStoreData] = useState<any>(null);
  const [isTaxVisible, setIsTaxVisible] = useState<boolean>(false);
  const toggleTaxVisible = () => setIsTaxVisible(prev => !prev);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ticketDetail =
    storeData?.event_book?.length > 0 ? storeData?.event_book[0]['0'] : null;
  const recurringDate = getRecurringTicketDateLabel(
    item?.event_ticket_type ?? storeData?.event_ticket_type,
    ticketDetail?.event_date,
    eventDate,
  );
  const ticketArr =
    storeData?.event_book?.length > 0
      ? JSON.parse(storeData?.event_book[0]['0']?.event_ticket_details)
      : [];

  const { formattedDate: startDate, formattedTime: startTimeFormatted } =
    formatDateTime(storeData?.start_time);
  const { formattedDate: endDate, formattedTime: endTimeFormatted } =
    formatDateTime(storeData?.expiration_time);
  const taxData = JSON.parse(item?.tax);
  const filteredTickets = ticketArr?.filter(
    (ticket: any) => ticket?.buySeats > 0,
  );
  const { totalAmount, totalTax, percentTax, fixedTax } = calculateTaxes(
    filteredTickets,
    taxData,
  );
  const viewTicket = async () => {
    const params = {
      user_id: profile?.id,
      event_id: item?.id,
      login_type: profile?.social_provider?.login_type,
    };
    setLoading(true);
    try {
      const response = await axiosInstance.post('event-view-ticket', params);
      if (response?.data?.data) {
        setStoreData(response.data.data);
        setError(null);
      } else {
        setError('Data Not Found');
      }
    } catch (error: any) {
      // console.log('event view ticket failed:', error?.response?.data || error.message);
      setError('Error fetching ticket details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.id) {
      viewTicket();
    }
  }, [item, profile]);

  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          returnToEventsAfterTicket();
          return true;
        },
      );
      return () => backHandler.remove();
    }, []),
  );

  if (loading) {
    return (
      <Wrapper>
        <View style={styles.container}>
          <CustomHeader
            title="View Ticket"
            left={true}
            onBack={returnToEventsAfterTicket}
          />
          <CustomSkeleton />
        </View>
      </Wrapper>
    );
  }

  if (!storeData) {
    return (
      <Wrapper>
        <View style={styles.container}>
          <CustomHeader
            title="View Ticket"
            left={true}
            onBack={returnToEventsAfterTicket}
          />
          <EmptyData />
        </View>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <View style={styles.container}>
        <CustomHeader
          title="View Ticket"
          left={true}
          onBack={returnToEventsAfterTicket}
        />
        <ScrollView
          contentContainerStyle={{ paddingBottom: screenWidth * 0.1 }}
        >
          <View>
            <View style={styles.ticketContainer}>
              <View style={styles.ticketContent}>
                <CustomText numberOfLines={2} style={styles.titleText}>
                  {storeData?.heading}
                </CustomText>
                <TicketQrCode
                  code={ticketDetail?.qr_code}
                  style={styles.ticketImage}
                />
                <CustomText style={styles.ticketCode}>
                  {ticketDetail?.transaction_id}
                </CustomText>
              </View>

              <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                  <DetailItem label="Booking Partner" value="Indore Talk" />
                </View>
                <View style={styles.detailRow}>
                  <DetailItem label="Name" value={ticketDetail?.name} />
                  <DetailItem label="Ticket" value={ticketArr?.length} />
                </View>
                <View style={styles.detailRow}>
                  <DetailItem
                    label="Date"
                    value={
                      recurringDate ??
                      (!storeData?.expiration_time || startDate === endDate
                        ? startDate
                        : `${startDate} - ${endDate}`)
                    }
                  />
                  <DetailItem
                    label="Time"
                    value={`${startTimeFormatted}-${endTimeFormatted}`}
                  />
                </View>
                <View style={styles.detailRow}>
                  <DetailItem
                    label="Location"
                    value={storeData?.addressevent}
                    multiline
                  />
                </View>
              </View>

              {/* <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: screenWidth * 0.03,
                  marginLeft: screenWidth * 0.04,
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
                  {new Date(ticketDetail?.event_date).toDateString()}
                </Text>
              </View> */}
              <View style={styles.pricingContainer}>
                {ticketArr?.map((ticketDetail: any) =>
                  renderPricingItem(
                    ticketDetail?.ticketname,
                    ticketDetail?.buySeats,
                    ticketDetail?.totalAmount,
                  ),
                )}
              </View>

              <View style={styles.taxContainer}>
                <View
                  style={{
                    width: '100%',
                  }}
                >
                  <View style={styles.taxHeader}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={toggleTaxVisible}
                      style={styles.taxTouchableOpacity}
                    >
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
                            {ele?.valuetype === 'percent'
                              ? percentTax
                              : fixedTax}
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
                  ₹{ticketDetail?.amount}
                </CustomText>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                width: '95%',
                alignSelf: 'center',
                marginTop: screenWidth / 1.4,
                position: 'absolute',
              }}
            >
              <View
                style={{
                  width: screenWidth * 0.07,
                  height: screenWidth * 0.07,
                  backgroundColor: Colors.Background,
                  borderWidth: 1,
                  borderColor: Colors.Border,
                  borderRadius: 100,
                  flexDirection: 'row',
                }}
              >
                <View
                  style={{
                    backgroundColor: Colors.Background,
                    width: screenWidth * 0.06,
                    borderRadius: 100,
                    marginLeft: -2,
                    overflow: 'hidden',
                  }}
                />
                <View
                  style={{
                    width: screenWidth * 0.03,
                    height: screenWidth * 0.05,
                    borderRadius: 100,
                  }}
                />
              </View>
              <View style={styles.divider} />
              <View
                style={{
                  width: screenWidth * 0.07,
                  height: screenWidth * 0.07,
                  backgroundColor: Colors.Background,
                  borderWidth: 1,
                  borderColor: Colors.Border,
                  borderRadius: 100,
                  flexDirection: 'row',
                }}
              >
                <View
                  style={{
                    width: screenWidth * 0.03,
                    height: screenWidth * 0.05,
                    borderRadius: 100,
                  }}
                />
                <View
                  style={{
                    backgroundColor: Colors.Background,
                    width: screenWidth * 0.06,
                    borderRadius: 100,
                    marginLeft: -2,
                    overflow: 'hidden',
                  }}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Wrapper>
  );
};

const DetailItem = ({ label, value, multiline = false }: any) => (
  <View style={[styles.detailItem, multiline && styles.fullWidthDetail]}>
    <CustomText style={styles.detailLabel}>{label}</CustomText>
    <CustomText numberOfLines={multiline || label === 'Date' ? 0 : 1} style={styles.detailValue}>
      {value}
    </CustomText>
  </View>
);

const renderPricingItem = (label: string, value: string, price: string) => (
  <View style={styles.pricingItem}>
    <View style={styles.pricingLabelContainer}>
      <CustomText style={styles.detailLabel}>{label}</CustomText>
      <CustomText style={styles.detailValue}>{value} Ticket</CustomText>
    </View>
    <CustomText style={styles.detailValue}>₹{price}</CustomText>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.Background,
  },
  ticketContainer: {
    borderWidth: 1,
    borderColor: Colors.Border,
    width: '90%',
    alignSelf: 'center',
    borderRadius: 12,
  },
  ticketContent: {
    marginVertical: screenWidth * 0.03,
    padding: screenWidth * 0.04,
    gap: 5,
  },
  titleText: {
    fontSize: fontSize.h16,
    textAlign: 'center',
    fontFamily: SemiBold,
  },
  ticketImage: {
    width: screenWidth * 0.4,
    height: screenWidth * 0.4,
    alignSelf: 'center',
    resizeMode: 'contain',
  },
  ticketCode: {
    fontSize: fontSize.h15,
    textAlign: 'center',
    fontFamily: Medium,
    marginTop: 10,
  },
  divider: {
    backgroundColor: Colors.Border,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  pricingContainer: {
    backgroundColor: '#090909',
    paddingHorizontal: screenWidth * 0.04,
    paddingVertical: screenWidth * 0.02,
    gap: 6,
  },
  pricingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    paddingBottom: screenWidth * 0.03,
  },
  pricingLabelContainer: {
    gap: 4,
  },
  detailsContainer: {
    padding: screenWidth * 0.04,
    gap: 5,
    marginTop: screenWidth * 0.04,
  },
  detailItem: {
    gap: 5,
    width: '49%',
  },
  fullWidthDetail: {
    width: '100%',
  },
  detailLabel: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: Colors.White,
    opacity: 0.8,
  },
  detailValue: {
    fontSize: fontSize.h14,
    color: Colors.White,
    fontFamily: Medium,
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
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    padding: screenWidth * 0.04,
    backgroundColor: '#090909',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#090909',
    padding: screenWidth * 0.04,
    borderBottomRightRadius: 12,
    borderBottomLeftRadius: 12,
  },
  taxDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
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
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: Colors.White,
    fontSize: fontSize.h16,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    color: Colors.Primary,
    fontSize: fontSize.h16,
  },
});

export default ViewTicket;
