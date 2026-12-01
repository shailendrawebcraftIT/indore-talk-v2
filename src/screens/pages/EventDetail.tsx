// import React, {FC, memo, useState, useEffect} from 'react';
// import {
//   ActivityIndicator,
//   BackHandler,
//   Image,
//   Linking,
//   Platform,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import {useRoute} from '@react-navigation/native';
// import Wrapper from '@components/globle/Wrapper';
// import CustomHeader from '@components/globle/CustomHeader';
// import {goBack, navigate} from '@utils/navigationUtils';
// import CustomText from '@components/globle/CustomText';
// import CustomLike from '@components/ui/CustomLike';
// import CustomShare from '@components/ui/CustomShare';
// import {SvgXml} from 'react-native-svg';
// import {
//   Calendar,
//   Contact,
//   Language,
//   Location,
//   Minus,
//   Plus,
//   Time,
// } from '@assets/icons/svg';
// import {
//   eventLikeCount,
//   eventViewCount,
//   formatDateTime,
//   handleSvgIcon,
// } from '@utils/globle';
// import {
//   fontSize,
//   SemiBold,
//   screenWidth,
//   Regular,
//   Medium,
//   screenHeight,
// } from '@constants/Scaling';
// import {Colors} from '@constants/Colors';
// import useStorage from '@utils/useStorage';
// import CustomRenderHtml from '@components/explore/RenderHtml';
// import CustomButton from '@components/globle/CustomButton';
// import LoginModal from '@components/globle/LoginModal';
// import Toast from 'react-native-toast-message';
// import Swiper from '@components/events/Swiper';
// import EmptyData from '@components/globle/EmptyData';
// // @ts-ignore
// import _ from 'lodash';
// import axiosInstance from '@features/apiConfig';
// import CustomViewCount from '@components/ui/CustomViewCount';
// import CustomSkeleton from '@components/ui/CustomSkeleton';

// // Types
// interface RoutProps {
//   params: {
//     item: any;
//   };
// }

// interface InfoRowProps {
//   icon: React.ReactNode;
//   color: string;
//   text: string;
//   style?: object;
//   size?: number;
//   item?: any;
// }

// const EventDetail: FC = () => {
//   // @ts-ignore
//   const {params} = useRoute<{params: RouteParams}>();
//   const id = params?.id;
//   const {token, profile} = useStorage();
//   const [item, setItem] = useState<any>(params?.item);
//   const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
//   const [ticketQuantities, setTicketQuantities] = useState<{
//     [key: string]: number;
//   }>({});
//   const [ticketData, setTicketData] = useState<any[]>([]);
//   const toggleLoginModal = () => setLoginModalVisible(prev => !prev);
//   const hasSelectedTickets = Object?.values(ticketQuantities)?.some(
//     quantity => quantity > 0,
//   );

//   const [loading, setLoading] = useState<boolean>(false);

//   useEffect(() => {
//     if (!params?.item) {
//       setLoading(true);
//     }
//   }, [params]);

//   useEffect(() => {
//     const backAction = () => {
//       goBack();
//       return true;
//     };
//     const backHandler = BackHandler.addEventListener(
//       'hardwareBackPress',
//       backAction,
//     );

//     return () => backHandler.remove();
//   }, []);

//   const handleProceed = () => {
//     if (hasSelectedTickets) {
//       navigate('EventProceed', {item, ticketData});
//     } else {
//       Toast.show({
//         type: 'warningToast',
//         props: {
//           msg: 'Please select at least one ticket before proceeding.',
//         },
//       });
//     }
//   };

//   const fetchDetail = async (id: any) => {
//     const params = {id: id, user_id: profile?.id};

//     try {
//       const response = await axiosInstance.post('event/single', params);
//       if (response?.data?.data) {
//         if (!_.isEqual(response.data?.data, item)) {
//           setItem(response.data?.data);
//         }
//       }
//       setLoading(false);
//     } catch (error: any) {
//       // console.log(error.message || 'Failed to fetch details');
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (id) {
//       fetchDetail(id);
//     }
//   }, [id, profile]);

//   useEffect(() => {
//     if (item?.ticket) {
//       const initialTicketData = item?.ticket?.map((ticket: any) => ({
//         buySeats: 0,
//         ticketname: ticket?.ticketname,
//         perSeat_amount: Number(ticket?.per_amount),
//         totalTicket: Number(ticket?.ticketnumber),
//         ticket_id: ticket?.id,
//         totalAmount: Number(ticket?.per_amount),
//       }));
//       setTicketData(initialTicketData);
//     }
//     if (item?.ticket) {
//       // @ts-ignore
//       const initialTicketData = item.ticket.reduce((acc, ticket) => {
//         const type = ticket.ticketname;
//         const quantity = 0;

//         acc[type] = (acc[type] || 0) + quantity;
//         return acc;
//       }, {});

//       setTicketQuantities(initialTicketData);
//     }
//   }, [item]);

//   const handleQuantityChange = (
//     ticketType: string,
//     change: number,
//     ticketnumber: number, // available seats
//   ) => {
//     setTicketQuantities(prev => {
//       const ticketItem = item?.ticket?.find(
//         (ticket: any) => ticket?.ticketname === ticketType,
//       );
//       if (!ticketItem) return prev;

//       const newQuantity = (prev[ticketType] || 0) + change;

//       // ✅ Validation rules
//       const finalQuantity = Math.max(newQuantity, 0); // never negative
//       const maxAllowed = Math.min(
//         ticketnumber, // available seats
//         ticketItem?.max_limit_ticket ?? ticketnumber, // max limit if exists
//       );

//       if (finalQuantity <= maxAllowed) {
//         const ticketAdjustment = change > 0 ? -change : -change; // this line seems suspicious (I'll explain below 👇)

//         setTicketData(prevData =>
//           prevData?.map(ticket =>
//             ticket?.ticketname === ticketType
//               ? {
//                   ...ticket,
//                   buySeats: finalQuantity,
//                   totalAmount: ticket?.perSeat_amount * finalQuantity,
//                   totalTicket: ticket?.totalTicket + ticketAdjustment,
//                 }
//               : ticket,
//           ),
//         );

//         return {...prev, [ticketType]: finalQuantity};
//       }

//       // ❌ Block change if exceeding limits
//       return prev;
//     });
//   };
//   const {formattedDate: startDate, formattedTime: startTimeFormatted} =
//     formatDateTime(item?.start_time);
//   const {formattedDate: endDate, formattedTime: endTimeFormatted} =
//     formatDateTime(item?.expiration_time);
//   const currentDate = new Date();
//   const startDateTime = new Date(item?.start_time);
//   const isStartDateValid = currentDate > startDateTime;

//   const InfoRow: FC<InfoRowProps> = memo(
//     ({icon, color, text, style, size, item}) => (
//       <View
//         style={[
//           styles.infoRow,
//           {
//             alignItems: 'flex-start',
//           },
//         ]}>
//         <SvgXml
//           xml={handleSvgIcon({
//             iconColor: color,
//             iconName: icon,
//             iconStroke: Colors.White,
//           })}
//           width={size}
//           height={size}
//         />
//         <CustomText style={style}>
//           {text}
//           {'  '}
//           {item?.map_url && icon == Location && (
//             <Text
//               onPress={() => Linking.openURL(item?.map_url)}
//               style={styles.mapLinkText}>
//               View on map
//             </Text>
//           )}
//         </CustomText>
//       </View>
//     ),
//   );

//   const TicketSelector: FC<{
//     ticket: any;
//     onChange: (type: string, change: number) => void;
//     quantities: any;
//   }> = memo(({ticket, onChange, quantities}) => (
//     <View key={ticket.id} style={styles.ticketItemContainer}>
//       <View style={{gap: 8, width: '75%'}}>
//         <CustomText style={styles.ticketName}>{ticket?.ticketname}</CustomText>
//         <CustomText style={styles.ticketPrice}>
//           {`₹${ticket?.per_amount} | ${ticket?.ticketnumber} Seats Available`}
//         </CustomText>
//       </View>
//       {ticket?.ticketnumber == 0 ? (
//         <View
//           style={{
//             backgroundColor: Colors.Primary,
//             flexDirection: 'row',
//             gap: 6,
//             borderRadius: 4,
//             paddingHorizontal: screenWidth * 0.02,
//             paddingVertical: screenWidth * 0.01,
//           }}>
//           <Image
//             source={require('@assets/icons/event.png')}
//             style={{
//               width: screenWidth * 0.042,
//               height: screenWidth * 0.042,
//             }}
//           />
//           <CustomText
//             style={{
//               fontSize: fontSize.h12,
//               fontFamily: Regular,
//             }}>
//             Soldout
//           </CustomText>
//         </View>
//       ) : (
//         <View style={styles.quantityContainer}>
//           <TouchableOpacity
//             disabled={
//               isStartDateValid ||
//               quantities[ticket?.ticketname] === 0 ||
//               quantities == null
//             }
//             onPress={() =>
//               // @ts-ignore
//               onChange(ticket.ticketname, -1, ticket?.ticketnumber)
//             }
//             style={styles.quantityButton}>
//             <SvgXml
//               xml={handleSvgIcon({
//                 iconColor: Colors.Secondary,
//                 iconName: Minus,
//                 iconStroke: Colors.White,
//               })}
//               width={screenWidth * 0.04}
//               height={screenWidth * 0.04}
//             />
//           </TouchableOpacity>
//           <CustomText style={styles.quantityText}>
//             {quantities[ticket?.ticketname] || 0}
//           </CustomText>
//           <TouchableOpacity
//             disabled={isStartDateValid}
//             onPress={() =>
//               // @ts-ignore
//               onChange(ticket?.ticketname, 1, ticket?.ticketnumber)
//             }
//             style={styles.quantityButton}>
//             <SvgXml
//               xml={handleSvgIcon({
//                 iconColor: Colors.Secondary,
//                 iconName: Plus,
//                 iconStroke: Colors.White,
//               })}
//               width={screenWidth * 0.04}
//               height={screenWidth * 0.04}
//             />
//           </TouchableOpacity>
//         </View>
//       )}
//     </View>
//   ));

//   if (loading) {
//     return (
//       <Wrapper>
//         <CustomHeader title={item?.business_name} left={true} onBack={goBack} />
//         <CustomSkeleton />
//       </Wrapper>
//     );
//   }
//   if (!item) {
//     return (
//       <Wrapper>
//         <CustomHeader title="Event Details" left={true} onBack={goBack} />
//         <EmptyData />
//       </Wrapper>
//     );
//   }
//   return (
//     <Wrapper>
//       <CustomHeader title="Event Details" left={true} onBack={goBack} />
//       <ScrollView showsVerticalScrollIndicator={false}>
//         <View style={{width: '92%', alignSelf: 'center'}}>
//           <Swiper item={item} />
//         </View>
//         <View style={styles.infoContainer}>
//           <CustomText style={styles.businessName}>{item?.heading}</CustomText>
//           <View style={styles.detailsContainer}>
//             <View style={styles.interactionContainer}>
//               <CustomLike item={item} defaultCount={eventLikeCount} />

//               <CustomShare item={item} type="event-home/event" />
//               <CustomViewCount
//                 count={item?.view_count}
//                 defaultCount={eventViewCount}
//               />
//             </View>
//           </View>
//           <View style={styles.separator} />
//           <View style={styles.infoRowContainer}>
//             <InfoRow
//               icon={Calendar}
//               color={Colors.Primary}
//               text={
//                 startDate === endDate ? startDate : `${startDate} - ${endDate}`
//               }
//               style={styles.dateStyle}
//               size={screenWidth * 0.05}
//             />
//             <InfoRow
//               icon={Time}
//               color={Colors.Primary}
//               text={`${startTimeFormatted} - ${endTimeFormatted}`}
//               style={styles.dateStyle}
//               size={screenWidth * 0.05}
//             />
//             {item?.language && (
//               <InfoRow
//                 icon={Language}
//                 color={Colors.Primary}
//                 text={item?.language}
//                 style={styles.dateStyle}
//                 size={screenWidth * 0.05}
//               />
//             )}
//             {item?.addressevent && (
//               <InfoRow
//                 icon={Location}
//                 color={Colors.Primary}
//                 text={item?.addressevent}
//                 style={[
//                   styles.dateStyle,
//                   {
//                     width: '90%',
//                     alignItem: '',
//                   },
//                 ]}
//                 size={screenWidth * 0.05}
//                 item={item}
//               />
//             )}
//           </View>

//           {item?.contactdetails && (
//             <>
//               <View style={styles.separator} />
//               <View style={{marginVertical: screenWidth * 0.03, gap: 10}}>
//                 <CustomText style={styles.contactDetailsTitle}>
//                   Contact Details
//                 </CustomText>
//                 <TouchableOpacity
//                   onPress={() =>
//                     Linking.openURL(`tel:${item?.contactdetails}`)
//                   }>
//                   <InfoRow
//                     icon={Contact}
//                     color={Colors.White}
//                     text={item?.contactdetails}
//                     style={styles.dateStyle}
//                     size={screenWidth * 0.042}
//                   />
//                 </TouchableOpacity>
//               </View>
//             </>
//           )}

//           {item?.event_ticket_type !== 'paid' ? (
//             <>
//               <View style={styles.separator} />
//               <View style={styles.ticketCategoryContainer}>
//                 <CustomText style={styles.ticketCategoryTitle}>
//                   Ticket Category
//                 </CustomText>
//               </View>
//               {item?.event_ticket_type === 'free' ? (
//                 <CustomText style={styles.freeEventText}>Free Event</CustomText>
//               ) : (
//                 <View style={styles.registrationContainer}>
//                   <CustomText style={styles.registrationText}>
//                     Registration at :
//                   </CustomText>
//                   <View>
//                     <CustomButton
//                       onPress={() => Linking.openURL(item?.registration_link)}
//                       title={'Click here'}
//                       style={styles.registrationButton}
//                       textStyle={styles.registrationButtonText}
//                     />
//                   </View>
//                 </View>
//               )}
//             </>
//           ) : (
//             <>
//               <View style={styles.separator} />
//               <View style={{marginVertical: screenWidth * 0.03, gap: 10}}>
//                 <View style={styles.selectTicketTypeContainer}>
//                   <CustomText style={styles.selectTicketTypeTitle}>
//                     Select Ticket Type
//                   </CustomText>
//                 </View>
//                 {item?.ticket?.map((ticket: any) => (
//                   <TicketSelector
//                     key={ticket?.id}
//                     ticket={ticket}
//                     // @ts-ignore
//                     onChange={handleQuantityChange}
//                     quantities={ticketQuantities}
//                   />
//                 ))}
//               </View>
//             </>
//           )}

//           {item?.aboutevent && (
//             <View
//               style={{
//                 paddingBottom:
//                   item?.event_ticket_type === 'paid'
//                     ? screenWidth * 0.24
//                     : screenWidth * 0.04,
//               }}>
//               <View style={styles.separator} />
//               <CustomText style={styles.aboutEventTitle}>
//                 About Event
//               </CustomText>
//               <CustomRenderHtml source={item?.aboutevent} />
//             </View>
//           )}
//         </View>
//       </ScrollView>

//       {item?.event_ticket_type === 'paid' && (
//         <View style={styles.footerContainer}>
//           <View style={styles.buttonContainer}>
//             <>
//               {isStartDateValid ? (
//                 <CustomButton
//                   disabled={isStartDateValid}
//                   title="Event has started"
//                   style={{
//                     width: '100%',
//                     backgroundColor: Colors.Black_80,
//                     height: screenWidth * 0.1,
//                   }}
//                   textStyle={styles.buyTicketButtonText}
//                 />
//               ) : (
//                 <CustomButton
//                   title="Buy Ticket"
//                   style={{
//                     width: '100%',
//                     backgroundColor: hasSelectedTickets
//                       ? Colors.Primary
//                       : Colors.Black_80,
//                     height: screenWidth * 0.1,
//                   }}
//                   textStyle={styles.buyTicketButtonText}
//                   onPress={() => (token ? handleProceed() : toggleLoginModal())}
//                 />
//               )}
//             </>
//           </View>
//         </View>
//       )}

//       {loginModalVisible && (
//         <LoginModal
//           modalVisible={loginModalVisible}
//           onPress={toggleLoginModal}
//         />
//       )}
//     </Wrapper>
//   );
// };

// const styles = StyleSheet.create({
//   infoContainer: {
//     width: '92%',
//     alignSelf: 'center',
//     marginVertical: screenWidth * 0.03,
//   },
//   businessName: {
//     fontSize: fontSize.h16,
//     fontFamily: SemiBold,
//     textTransform: 'capitalize',
//     color: Colors.White,
//   },
//   detailsContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginVertical: screenWidth * 0.03,
//   },
//   interactionContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: screenWidth * 0.04,
//   },
//   viewsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     gap: 6,
//   },
//   viewsText: {
//     color: Colors.Black_60,
//     fontSize: fontSize.h12,
//     fontFamily: SemiBold,
//   },
//   separator: {
//     borderBottomWidth: StyleSheet.hairlineWidth,
//     borderBottomColor: Colors.Border,
//     marginVertical: 5,
//   },
//   infoRowContainer: {
//     gap: screenWidth * 0.024,
//     marginVertical: 10,
//   },
//   infoRow: {
//     flexDirection: 'row',
//     gap: 6,
//     alignItems: 'center',
//   },
//   dateStyle: {
//     color: Colors.White,
//     fontSize: fontSize.h13,
//     fontFamily: Regular,
//     marginLeft: 5,
//   },
//   mapLinkText: {
//     color: Colors.Primary,
//     textDecorationLine: 'underline',
//     fontFamily: Regular,
//     fontSize: fontSize.h12,
//   },
//   contactDetailsTitle: {
//     fontSize: fontSize.h14,
//     fontFamily: SemiBold,
//   },
//   ticketCategoryContainer: {
//     width: '100%',
//     backgroundColor: Colors.Black_80,
//     paddingHorizontal: 10,
//     paddingVertical: screenWidth * 0.02,
//     marginVertical: screenWidth * 0.03,
//     borderRadius: 4,
//   },
//   ticketCategoryTitle: {
//     fontSize: fontSize.h13,
//     fontFamily: Medium,
//   },
//   freeEventText: {
//     fontSize: fontSize.h12,
//     fontFamily: Regular,
//   },
//   registrationContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//     marginVertical: 10,
//   },
//   registrationText: {
//     fontSize: fontSize.h12,
//     fontFamily: Regular,
//   },
//   registrationButton: {
//     width: screenWidth * 0.2,
//     backgroundColor: Colors.Primary,
//     paddingVertical: 2,
//   },
//   registrationButtonText: {
//     fontSize: fontSize.h12,
//     fontFamily: Regular,
//   },
//   selectTicketTypeContainer: {
//     width: '100%',
//     backgroundColor: Colors.Black_80,
//     paddingHorizontal: 10,
//     paddingVertical: screenWidth * 0.02,
//     borderRadius: 4,
//   },
//   selectTicketTypeTitle: {
//     fontSize: fontSize.h13,
//     fontFamily: Medium,
//   },
//   ticketItemContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   ticketName: {
//     fontSize: fontSize.h13,
//     fontFamily: Medium,
//     color: '#9A9A9A',
//   },
//   ticketPrice: {
//     fontSize: fontSize.h14,
//     fontFamily: Medium,
//   },
//   perPersonText: {
//     fontSize: fontSize.h10,
//   },
//   quantityContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: screenWidth * 0.03,
//   },
//   quantityButton: {
//     width: screenWidth * 0.06,
//     height: screenWidth * 0.06,
//     backgroundColor: Colors.Black_80,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: 100,
//   },
//   quantityText: {
//     fontSize: fontSize.h15,
//     fontFamily: Medium,
//   },
//   aboutEventTitle: {
//     fontSize: fontSize.h14,
//     fontFamily: SemiBold,
//     marginVertical: screenWidth * 0.03,
//   },
//   buyTicketButton: {
//     width: '100%',
//     backgroundColor: Colors.Primary,
//     marginVertical: 30,
//     height: screenWidth * 0.1,
//   },
//   buyTicketButtonText: {
//     fontSize: fontSize.h16,
//     fontFamily: Medium,
//   },

//   footerContainer: {
//     position: 'absolute',
//     width: '100%',
//     alignSelf: 'center',
//     bottom: 0,
//     backgroundColor: Colors.Background,
//   },
//   buttonContainer: {
//     marginVertical: screenWidth * 0.04,
//     width: '92%',
//     alignSelf: 'center',
//     marginBottom: screenHeight >= 700 ? screenWidth * 0.14 : screenWidth * 0.06,
//   },
//   proceedButton: {
//     width: '100%',
//     backgroundColor: Colors.Primary,
//     height: screenWidth * 0.1,
//   },
//   proceedButtonText: {
//     fontSize: fontSize.h16,
//     fontFamily: Medium,
//   },
//   loadingContainer: {
//     backgroundColor: Colors.Primary,
//     borderRadius: 4,
//     height: screenWidth * 0.1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });

// export default EventDetail;

import React, { FC, memo, useState, useEffect } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import { navigate } from '@utils/navigationUtils';
import CustomText from '@components/globle/CustomText';
import CustomLike from '@components/ui/CustomLike';
import CustomShare from '@components/ui/CustomShare';
import { SvgXml } from 'react-native-svg';
import {
  Calendar,
  Contact,
  Language,
  Location,
  Minus,
  Plus,
  Time,
} from '@assets/icons/svg';
import {
  eventLikeCount,
  eventViewCount,
  formatDateTime,
  handleSvgIcon,
} from '@utils/globle';
import {
  fontSize,
  SemiBold,
  screenWidth,
  Regular,
  Medium,
  screenHeight,
} from '@constants/Scaling';
import { Colors } from '@constants/Colors';
import useStorage from '@utils/useStorage';
import CustomRenderHtml from '@components/explore/RenderHtml';
import CustomButton from '@components/globle/CustomButton';
import LoginModal from '@components/globle/LoginModal';
import Toast from 'react-native-toast-message';
import Swiper from '@components/events/Swiper';
import EmptyData from '@components/globle/EmptyData';
// @ts-ignore
import _ from 'lodash';
import axiosInstance from '@features/apiConfig';
import CustomViewCount from '@components/ui/CustomViewCount';
import CustomSkeleton from '@components/ui/CustomSkeleton';
import {
  getAvailableEventTickets,
  buildEventTicketData,
  hasEventStarted,
} from '@utils/eventTickets';

// Types
interface RoutProps {
  params: {
    item: any;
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

const EventDetail: FC = () => {
  // @ts-ignore
  const { params } = useRoute<{ params: RouteParams }>();
  const id = params?.id;
  const { token, profile } = useStorage();
  const navigation = useNavigation();
  const goBackSafe = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.dispatch(CommonActions.reset({
        index: 0,
        routes: [token ? { name: 'BottomTab', params: { screen: 'Events' } } : { name: 'Login' }],
      }));
    }
  };
  const [item, setItem] = useState<any>(params?.item);
  const [loginModalVisible, setLoginModalVisible] = useState<boolean>(false);
  const [ticketQuantities, setTicketQuantities] = useState<{
    [key: string]: number;
  }>({});
  const toggleLoginModal = () => setLoginModalVisible(prev => !prev);
  const hasSelectedTickets = Object?.values(ticketQuantities)?.some(
    quantity => quantity > 0,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [eventDate, setEventDate] = useState<string>('');
  // console.log(eventDate, 'eventDate');
  // useEffect(() => {
  //   const today = new Date();
  //   // format to YYYY-MM-DD
  //   // const formattedDate = item?.event_dates[0].toISOString().split('T')[0];
  //   setEventDate(item?.ticket[0].event_date);
  // }, [item]);

  /* console.log(item, 'item'); */
  useEffect(() => {
    const today = new Date();
    // Format the local date as YYYY-MM-DD (toISOString would use UTC)
    const formattedDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    setEventDate(formattedDate);
  }, []);

  useEffect(() => {
    if (!params?.item) {
      setLoading(true);
    }
  }, [params]);

  useEffect(() => {
    const backAction = () => {
      goBackSafe();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [navigation, token]);

  const handleProceed = () => {
    if (hasSelectedTickets) {
      navigate('EventProceed', { item, ticketData, eventDate });
    } else {
      Toast.show({
        type: 'warningToast',
        props: {
          msg: 'Please select at least one ticket before proceeding.',
        },
      });
    }
  };

  const fetchDetail = async (id: any) => {
    const params = { id: id, user_id: profile?.id };

    try {
      const response = await axiosInstance.post('event/single', params);
      if (response?.data?.data) {
        if (!_.isEqual(response.data?.data, item)) {
          setItem(response.data?.data);
        }
      }
      setLoading(false);
    } catch (error: any) {
      // console.log(error.message || 'Failed to fetch details');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetail(id);
    }
  }, [id, profile]);

  useEffect(() => {
    setTicketQuantities({});
  }, [item, eventDate]);

  const handleQuantityChange = (
    ticketType: string,
    change: number,
    ticketnumber: number, // available seats
  ) => {
    setTicketQuantities(prev => {
      const ticketItem = filteredTicket.find(
        (ticket: any) => ticket?.ticketname === ticketType,
      );
      if (!ticketItem) return prev;

      const newQuantity = (prev[ticketType] || 0) + change;

      // ✅ Validation rules
      const finalQuantity = Math.max(newQuantity, 0); // never negative
      const maxAllowed = Math.min(
        ticketnumber, // available seats
        ticketItem?.max_limit_ticket ?? ticketnumber, // max limit if exists
      );
      if (finalQuantity <= maxAllowed) {
        return { ...prev, [ticketType]: finalQuantity };
      }

      // ❌ Block change if exceeding limits
      return prev;
    });
  };

  const { formattedDate: startDate, formattedTime: startTimeFormatted } =
    formatDateTime(item?.start_time);
  const { formattedDate: endDate, formattedTime: endTimeFormatted } =
    formatDateTime(item?.expiration_time);

  const getDayAndMonth = (dateStr: string) => {
    const date = new Date(dateStr);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }); // e.g., Monday
    const monthName = date.toLocaleDateString('en-US', { month: 'short' }); // e.g., September
    const monthNumber = date.getMonth() + 1; // 1–12
    const dayNumber = date.getDate();
    return {
      dayName,
      monthName,
      monthNumber,
      dayNumber,
    };
  };

  const filteredTicket = getAvailableEventTickets(item, eventDate);
  const ticketData = buildEventTicketData(filteredTicket, ticketQuantities);

  // ✅ Get unique event dates from tickets
  // const uniqueDates = Array.from(
  //   new Set(item?.ticket?.map((t: any) => t?.event_date)),
  // ).sort(
  //   // @ts-ignore
  //   (a: string, b: string) => new Date(a).getTime() - new Date(b).getTime(),
  // );

  const today = new Date();
  today.setHours(0, 0, 0, 0); // avoid time issues

  const uniqueDates = Array.from(
    new Set(
      item?.ticket
        ?.map((t: any) => t?.event_date)
        ?.filter((d: string) => new Date(d) >= today), // 🔥 remove old dates
    ),
  )?.sort((a: string, b: string) => {
    return new Date(a)?.getTime() - new Date(b)?.getTime();
  });

  // Recurring: pre-select the first upcoming date (today if it is one) so
  // its tickets, or "Event has started", show without a tap.
  const uniqueDatesKey = uniqueDates.join(',');
  useEffect(() => {
    if (
      item?.event_ticket_type === 'recurring' &&
      uniqueDates.length > 0 &&
      !uniqueDates.includes(eventDate)
    ) {
      setEventDate(uniqueDates[0] as string);
    }
  }, [item?.event_ticket_type, uniqueDatesKey, eventDate]);

  const isStartDateValid = hasEventStarted(item, eventDate);

  const InfoRow: FC<InfoRowProps> = memo(
    ({ icon, color, text, style, size, item }) => (
      <View
        style={[
          styles.infoRow,
          {
            alignItems: 'flex-start',
          },
        ]}
      >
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
          {item?.map_url && icon == Location && (
            <Text
              onPress={() => Linking.openURL(item?.map_url)}
              style={styles.mapLinkText}
            >
              View on map
            </Text>
          )}
        </CustomText>
      </View>
    ),
  );

  const TicketSelector: FC<{
    ticket: any;
    onChange: (type: string, change: number) => void;
    quantities: any;
  }> = memo(({ ticket, onChange, quantities }) => (
    <View key={ticket.id} style={styles.ticketItemContainer}>
      <View style={{ gap: 8, width: '75%' }}>
        <CustomText style={styles.ticketName}>{ticket?.ticketname}</CustomText>
        <CustomText style={styles.ticketPrice}>
          {`₹${ticket?.per_amount} | ${ticket?.ticketnumber} Seats Available`}
        </CustomText>
      </View>
      {ticket?.ticketnumber == 0 ? (
        <View
          style={{
            backgroundColor: Colors.Primary,
            flexDirection: 'row',
            gap: 6,
            borderRadius: 4,
            paddingHorizontal: screenWidth * 0.02,
            paddingVertical: screenWidth * 0.01,
          }}
        >
          <Image
            source={require('@assets/icons/event.png')}
            style={{
              width: screenWidth * 0.042,
              height: screenWidth * 0.042,
            }}
          />
          <CustomText
            style={{
              fontSize: fontSize.h12,
              fontFamily: Regular,
            }}
          >
            Soldout
          </CustomText>
        </View>
      ) : (
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            disabled={
              isStartDateValid ||
              quantities[ticket?.ticketname] === 0 ||
              quantities == null
            }
            onPress={() =>
              // @ts-ignore
              onChange(ticket.ticketname, -1, ticket?.ticketnumber)
            }
            style={styles.quantityButton}
          >
            <SvgXml
              xml={handleSvgIcon({
                iconColor: Colors.Secondary,
                iconName: Minus,
                iconStroke: Colors.White,
              })}
              width={screenWidth * 0.04}
              height={screenWidth * 0.04}
            />
          </TouchableOpacity>
          <CustomText style={styles.quantityText}>
            {quantities[ticket?.ticketname] || 0}
          </CustomText>
          <TouchableOpacity
            disabled={isStartDateValid}
            onPress={() =>
              // @ts-ignore
              onChange(ticket?.ticketname, 1, ticket?.ticketnumber)
            }
            style={styles.quantityButton}
          >
            <SvgXml
              xml={handleSvgIcon({
                iconColor: Colors.Secondary,
                iconName: Plus,
                iconStroke: Colors.White,
              })}
              width={screenWidth * 0.04}
              height={screenWidth * 0.04}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  ));

  /* console.log(eventDate, '---'); */

  /* console.log(uniqueDates, 'uniqueDates'); */

  if (loading) {
    return (
      <Wrapper>
        <CustomHeader title={item?.business_name} left={true} onBack={goBackSafe} />
        <CustomSkeleton />
      </Wrapper>
    );
  }
  if (!item) {
    return (
      <Wrapper>
        <CustomHeader title="Event Details" left={true} onBack={goBackSafe} />
        <EmptyData />
      </Wrapper>
    );
  }
  return (
    <Wrapper>
      <CustomHeader title="Event Details" left={true} onBack={goBackSafe} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ width: '92%', alignSelf: 'center' }}>
          <Swiper item={item} />
        </View>
        <View style={styles.infoContainer}>
          <CustomText style={styles.businessName}>{item?.heading}</CustomText>
          <View style={styles.detailsContainer}>
            <View style={styles.interactionContainer}>
              <CustomLike item={item} defaultCount={eventLikeCount} />

              <CustomShare item={item} type="event-home/event" />
              <CustomViewCount
                count={item?.view_count}
                defaultCount={eventViewCount}
              />
            </View>
          </View>
          <View style={styles.separator} />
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
                style={[
                  styles.dateStyle,
                  {
                    width: '90%',
                    alignItem: '',
                  },
                ]}
                size={screenWidth * 0.05}
                item={item}
              />
            )}
          </View>

          {item?.contactdetails && (
            <>
              <View style={styles.separator} />
              <View style={{ marginVertical: screenWidth * 0.03, gap: 10 }}>
                <CustomText style={styles.contactDetailsTitle}>
                  Contact Details
                </CustomText>
                <TouchableOpacity
                  onPress={() => Linking.openURL(`tel:${item?.contactdetails}`)}
                >
                  <InfoRow
                    icon={Contact}
                    color={Colors.White}
                    text={item?.contactdetails}
                    style={styles.dateStyle}
                    size={screenWidth * 0.042}
                  />
                </TouchableOpacity>
              </View>
            </>
          )}

          {item?.event_ticket_type === 'free' && (
            <CustomText style={styles.freeEventText}>Free Event</CustomText>
          )}

          {item?.event_ticket_type === 'registration' && (
            <View style={styles.registrationContainer}>
              <CustomText style={styles.registrationText}>
                Registration at :
              </CustomText>
              <View>
                <CustomButton
                  onPress={() => Linking.openURL(item?.registration_link)}
                  title={'Click here'}
                  style={styles.registrationButton}
                  textStyle={styles.registrationButtonText}
                />
              </View>
            </View>
          )}

          {item?.event_ticket_type === 'paid' && (
            <>
              <View style={styles.separator} />
              <View style={{ marginVertical: screenWidth * 0.03, gap: 10 }}>
                {item?.ticket?.length > 0 && (
                  <>
                    <View style={styles.selectTicketTypeContainer}>
                      <CustomText style={styles.selectTicketTypeTitle}>
                        Select Ticket Type
                      </CustomText>
                    </View>
                    {item?.ticket?.map((ticket: any) => (
                      <TicketSelector
                        key={ticket?.id}
                        ticket={ticket}
                        // @ts-ignore
                        onChange={handleQuantityChange}
                        quantities={ticketQuantities}
                      />
                    ))}
                  </>
                )}
              </View>
            </>
          )}

          {item?.event_ticket_type === 'recurring' && (
            <>
              {uniqueDates?.length > 0 && (
                <>
                  <View style={styles.separator} />
                  <View style={styles.ticketCategoryContainer}>
                    <CustomText style={styles.ticketCategoryTitle}>
                      Ticket Category
                    </CustomText>
                  </View>
                  <>
                    <View style={styles.separator} />
                    <View
                      style={{ marginVertical: screenWidth * 0.03, gap: 10 }}
                    >
                      <CustomText style={styles.contactDetailsTitle}>
                        Date
                      </CustomText>

                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                      >
                        {uniqueDates?.map((date: any) => (
                          <TouchableOpacity
                            key={date}
                            onPress={() => setEventDate(date)}
                            style={{
                              width: screenWidth * 0.16,
                              backgroundColor:
                                eventDate === date
                                  ? Colors.Primary
                                  : Colors.Black_80,
                              borderRadius: 12,
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginRight: screenWidth * 0.03,
                              gap: 4,
                              paddingVertical: screenWidth * 0.01,
                            }}
                          >
                            <CustomText
                              style={{
                                fontSize: fontSize.h14,
                                fontFamily: Medium,
                                color: Colors.White,
                              }}
                            >
                              {getDayAndMonth(date).dayName}
                            </CustomText>

                            <View
                              style={{
                                width: screenWidth * 0.085,
                                height: screenWidth * 0.085,
                                borderRadius: 100,
                                backgroundColor:
                                  eventDate === date
                                    ? Colors.White
                                    : Colors.Black_80,
                                justifyContent: 'center',
                                alignItems: 'center',
                                borderWidth: 1,
                                borderColor:
                                  eventDate === date
                                    ? Colors.White
                                    : Colors.Primary,
                              }}
                            >
                              <CustomText
                                style={{
                                  fontSize: fontSize.h16,
                                  fontFamily: Medium,
                                  color:
                                    eventDate === date
                                      ? Colors.Black
                                      : Colors.White,
                                  lineHeight: 30,
                                }}
                              >
                                {getDayAndMonth(date).dayNumber}
                              </CustomText>
                            </View>

                            <CustomText
                              style={{
                                fontSize: fontSize.h14,
                                fontFamily: Medium,
                                color: Colors.White,
                              }}
                            >
                              {getDayAndMonth(date).monthName}
                            </CustomText>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>

                      {filteredTicket?.length > 0 && (
                        <>
                          <View style={styles.selectTicketTypeContainer}>
                            <CustomText style={styles.selectTicketTypeTitle}>
                              Select Ticket Type
                            </CustomText>
                          </View>
                          {filteredTicket?.map((ticket: any) => (
                            <TicketSelector
                              key={ticket?.id}
                              ticket={ticket}
                              // @ts-ignore
                              onChange={handleQuantityChange}
                              quantities={ticketQuantities}
                            />
                          ))}
                        </>
                      )}
                    </View>
                  </>
                </>
              )}
            </>
          )}

          {item?.aboutevent && (
            <View
              style={{
                paddingBottom:
                  item?.event_ticket_type === 'paid'
                    ? screenWidth * 0.24
                    : screenWidth * 0.04,
              }}
            >
              <View style={styles.separator} />
              <CustomText style={styles.aboutEventTitle}>
                About Event
              </CustomText>
              <CustomRenderHtml source={item?.aboutevent} />
            </View>
          )}
        </View>
      </ScrollView>

      {(item?.event_ticket_type === 'paid' ||
        item?.event_ticket_type === 'recurring') && (
        <View style={styles.footerContainer}>
          <View style={styles.buttonContainer}>
            <>
              {isStartDateValid ? (
                <CustomButton
                  disabled={isStartDateValid}
                  title="Event has started"
                  style={{
                    width: '100%',
                    backgroundColor: Colors.Black_80,
                    height: screenWidth * 0.1,
                  }}
                  textStyle={styles.buyTicketButtonText}
                />
              ) : (
                <CustomButton
                  title="Buy Ticket"
                  style={{
                    width: '100%',
                    backgroundColor: hasSelectedTickets
                      ? Colors.Primary
                      : Colors.Black_80,
                    height: screenWidth * 0.1,
                  }}
                  textStyle={styles.buyTicketButtonText}
                  onPress={() => (token ? handleProceed() : toggleLoginModal())}
                />
              )}
            </>
          </View>
        </View>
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
  infoContainer: {
    width: '92%',
    alignSelf: 'center',
    marginVertical: screenWidth * 0.03,
  },
  businessName: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    textTransform: 'capitalize',
    color: Colors.White,
  },
  detailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: screenWidth * 0.03,
  },
  interactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.04,
  },
  viewsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  viewsText: {
    color: Colors.Black_60,
    fontSize: fontSize.h12,
    fontFamily: SemiBold,
  },
  separator: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.Border,
    marginVertical: 5,
  },
  infoRowContainer: {
    gap: screenWidth * 0.024,
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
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
  contactDetailsTitle: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
  },
  ticketCategoryContainer: {
    width: '100%',
    backgroundColor: Colors.Black_80,
    paddingHorizontal: 10,
    paddingVertical: screenWidth * 0.02,
    marginVertical: screenWidth * 0.03,
    borderRadius: 4,
  },
  ticketCategoryTitle: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
  },
  freeEventText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
  },
  registrationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 10,
  },
  registrationText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
  },
  registrationButton: {
    width: screenWidth * 0.2,
    backgroundColor: Colors.Primary,
    paddingVertical: 2,
  },
  registrationButtonText: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
  },
  selectTicketTypeContainer: {
    width: '100%',
    backgroundColor: Colors.Black_80,
    paddingHorizontal: 10,
    paddingVertical: screenWidth * 0.02,
    borderRadius: 4,
  },
  selectTicketTypeTitle: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
  },
  ticketItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketName: {
    fontSize: fontSize.h13,
    fontFamily: Medium,
    color: '#9A9A9A',
  },
  ticketPrice: {
    fontSize: fontSize.h14,
    fontFamily: Medium,
  },
  perPersonText: {
    fontSize: fontSize.h10,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.03,
  },
  quantityButton: {
    width: screenWidth * 0.06,
    height: screenWidth * 0.06,
    backgroundColor: Colors.Black_80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
  },
  quantityText: {
    fontSize: fontSize.h15,
    fontFamily: Medium,
  },
  aboutEventTitle: {
    fontSize: fontSize.h14,
    fontFamily: SemiBold,
    marginVertical: screenWidth * 0.03,
  },
  buyTicketButton: {
    width: '100%',
    backgroundColor: Colors.Primary,
    marginVertical: 30,
    height: screenWidth * 0.1,
  },
  buyTicketButtonText: {
    fontSize: fontSize.h16,
    fontFamily: Medium,
  },

  footerContainer: {
    position: 'absolute',
    width: '100%',
    alignSelf: 'center',
    bottom: Platform.OS == 'android' ? screenWidth * 0.04 : 0,
    backgroundColor: Colors.Background,
  },
  buttonContainer: {
    marginVertical: screenWidth * 0.04,
    width: '92%',
    alignSelf: 'center',
    marginBottom: screenHeight > 800 ? screenWidth * 0.1 : screenWidth * 0.04,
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
});

export default EventDetail;
