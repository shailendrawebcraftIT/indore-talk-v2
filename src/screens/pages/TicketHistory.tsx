import TicketQrCode from '@components/ui/TicketQrCode';
import React, { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  FlatList,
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
import { goBack } from '@utils/navigationUtils';
import { calculateTaxes, formatDateTime, handleSvgIcon } from '@utils/globle';
import { Down, Up } from '@assets/icons/svg';
import { SvgXml } from 'react-native-svg';
import EmptyData from '@components/globle/EmptyData';
import { useRoute } from '@react-navigation/native';
import { getTicketHistoryDateLabel } from '@utils/eventTickets';
import axiosInstance from '@features/apiConfig';
import useStorage from '@utils/useStorage';

const TicketHistory: React.FC = () => {
  const route = useRoute();
  // @ts-ignore
  const { item } = route?.params;
  const ticket = item?.bookings;
  const reverted = [...ticket]?.reverse();
  const { profile } = useStorage();
  const [eventDetail, setEventDetail] = useState<any>(null);
  const event = eventDetail?.id === item?.event?.id ? eventDetail : item?.event;
  useEffect(() => {
    let active = true;
    if (!item?.event?.id || item.event.event_ticket_type === 'paid') return;
    axiosInstance
      .post('event/single', { id: item.event.id, user_id: profile?.id })
      .then(response => {
        const detail = response?.data?.data;
        if (active && detail) {
          setEventDetail({ ...item.event, ...detail });
        }
      })
      .catch(() => {
        /* Keep booking dates; never substitute today's date. */
      });
    return () => {
      active = false;
    };
  }, [item?.event, profile?.id]);
  const [isTaxVisible, setIsTaxVisible] = useState<boolean>(false);
  const toggleTaxVisible = () => setIsTaxVisible(prev => !prev);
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

  const renderTicketItem = ({ item }: { item: any }) => {
    const event_ticket_details = JSON.parse(item?.event_ticket_details);
    const { formattedDate: startDate, formattedTime: startTimeFormatted } =
      formatDateTime(event?.start_time);
    const { formattedDate: endDate, formattedTime: endTimeFormatted } =
      formatDateTime(event?.expiration_time);
    const taxData = JSON.parse(event?.tax);
    const filteredTickets = event_ticket_details.filter(
      (ticket: any) => ticket?.buySeats > 0,
    );
    const { totalAmount, totalTax, percentTax, fixedTax } = calculateTaxes(
      filteredTickets,
      taxData,
    );
    return (
      <View
        style={{
          marginTop: screenWidth * 0.05,
        }}
      >
        <View style={styles.ticketContainer}>
          <View style={styles.ticketContent}>
            <CustomText numberOfLines={2} style={styles.titleText}>
              {event?.heading}
            </CustomText>
            <TicketQrCode code={item?.qr_code} style={styles.ticketImage} />
            <CustomText style={styles.ticketCode}>
              {item?.transaction_id}
            </CustomText>
          </View>

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <DetailItem label="Booking Partner" value="Indore Talk" />
            </View>

            <View style={styles.detailRow}>
              <DetailItem label="Name" value={item?.name} />
              <DetailItem label="Ticket" value={event_ticket_details?.length} />
            </View>
            <View style={styles.detailRow}>
              <DetailItem
                label="Date"
                value={
                  getTicketHistoryDateLabel(event, item) ??
                  (event?.expiration_time
                    ? `${startDate} - ${endDate}`
                    : startDate)
                }
              />
              <DetailItem
                label="Time"
                value={`${startTimeFormatted} - ${endTimeFormatted}`}
              />
            </View>
            <View style={[styles.detailRow]}>
              <DetailItem
                label="Location"
                value={event?.addressevent}
                multiline
              />
            </View>
          </View>
          {/* {item?.event_date !== null && (
            <View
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
                {new Date(item?.event_date).toDateString()}
              </Text>
            </View>
          )} */}
          <View style={styles.pricingContainer}>
            {event_ticket_details?.map((ticketDetail: any) =>
              renderPricingItem(
                ticketDetail?.ticketname,
                ticketDetail?.buySeats,
                ticketDetail?.totalAmount,
              ),
            )}

            <View style={styles.taxContainer}>
              <View>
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
                ₹{item?.amount}
              </CustomText>
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            width: '95%',
            alignSelf: 'center',
            marginTop: screenWidth / 1.42,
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
    );
  };

  return (
    <Wrapper>
      <View style={styles.container}>
        <CustomHeader title="View Ticket" left={true} onBack={goBack} />
        <FlatList
          data={reverted}
          renderItem={renderTicketItem}
          keyExtractor={(item: any, index: any) => index.toString()}
          contentContainerStyle={{ paddingBottom: screenWidth * 0.1 }}
          ListEmptyComponent={() => <EmptyData />}
        />
      </View>
    </Wrapper>
  );
};

const DetailItem = ({ label, value, multiline = false }: any) => (
  <View style={[styles.detailItem, multiline && styles.fullWidthDetail]}>
    <CustomText style={styles.detailLabel}>{label}</CustomText>
    <CustomText
      numberOfLines={multiline || label === 'Date' ? 0 : 1}
      style={styles.detailValue}
    >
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

export default TicketHistory;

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
    padding: screenWidth * 0.04,
    paddingVertical: screenWidth * 0.02,
    gap: 6,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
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
    marginTop: screenWidth * 0.05,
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
    width: '100%',
  },
  taxTouchableOpacity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
