// ---------------------------------------------------------------------------
// Order history of the logged in user (product/orders).
//
// Opened from More and right after a payment is verified in Cart, so the user
// lands on what was just bought. The tabs are the catalog ones and each one is
// the same call with its own kind (see @features/orderService).
//
// The API pages from 0 and says whether more is left, so the list loads the
// next page as it is scrolled and a pull refreshes it from the first page.
// ---------------------------------------------------------------------------
import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import Wrapper from '@components/globle/Wrapper';
import CustomHeader from '@components/globle/CustomHeader';
import CustomText from '@components/globle/CustomText';
import EmptyData from '@components/globle/EmptyData';
import VendorItemsSkeleton from '@components/ui/VendorItemsSkeleton';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import { CatalogTabData } from '@constants/Data';
import {
  fetchMyOrders,
  ORDER_KIND_BY_TAB,
  ORDERS_FIRST_PAGE,
  toOrderRows,
} from '@features/orderService';
import { getCheckoutError } from '@features/checkoutService';
import { Notification } from '@assets/icons/svg';
import { goBack } from '@utils/navigationUtils';
import useStorage from '@utils/useStorage';

// Characters kept while a description is collapsed, "More..." follows inline.
const DESCRIPTION_LIMIT = 95;

// "2026-09-22" -> "22 Sep 2026", the way the row prints an order date.
const formatOrderDate = (value: any) => {
  if (!value) {
    return '';
  }
  const parts = `${value}`.split('-').map(Number);
  const date =
    parts?.length === 3 && !parts.some(isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(value);
  if (isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const MyOrders: FC = () => {
  // Cart opens this screen with the tab of the order it just placed.
  // @ts-ignore
  const { params } = useRoute<{ params: { tab?: string } }>();
  const { profile, loading: storageLoading } = useStorage();

  const [activeTab, setActiveTab] = useState<string>(
    CatalogTabData?.includes(params?.tab as string)
      ? (params?.tab as string)
      : CatalogTabData[0],
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [page, setPage] = useState<number>(ORDERS_FIRST_PAGE);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Only the newest request may write to the list - the answer of a tab the
  // user already left is dropped.
  const requestRef = useRef<number>(0);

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

  const loadOrders = useCallback(
    async (nextPage: number, mode?: 'append' | 'refresh') => {
      if (!profile?.id) {
        return;
      }
      const requestId = ++requestRef.current;
      const isAppend = mode === 'append';

      if (isAppend) {
        setLoadingMore(true);
      } else if (mode === 'refresh') {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await fetchMyOrders({
          user_id: profile?.id,
          login_type: profile?.social_provider?.login_type,
          kind: ORDER_KIND_BY_TAB[activeTab],
          page: nextPage,
        });
        if (requestId !== requestRef.current) {
          return;
        }
        // console.log(response, 'response');
        setOrders(previous =>
          isAppend ? [...previous, ...response?.orders] : response?.orders,
        );
        setPage(response?.pagination?.page ?? nextPage);
        setHasMore(!!response?.pagination?.hasMore);
      } catch (error: any) {
        if (requestId !== requestRef.current) {
          return;
        }
        // A failed first page leaves the tab empty, a failed next page keeps
        // what is already listed.
        if (!isAppend) {
          setOrders([]);
          setHasMore(false);
        }
        Toast.show({
          type: 'normalToast',
          props: { msg: getCheckoutError(error) },
        });
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [activeTab, profile],
  );

  // Every tab starts at its first page. Nothing is loaded for a user the
  // storage does not know - the list is simply empty.
  useEffect(() => {
    setOrders([]);
    setExpandedId(null);
    setHasMore(false);
    setPage(ORDERS_FIRST_PAGE);

    if (profile?.id) {
      loadOrders(ORDERS_FIRST_PAGE);
      return;
    }
    if (!storageLoading) {
      setLoading(false);
    }
    // loadOrders only changes with the tab or the user, so this runs once per
    // tab and once the storage has answered.
  }, [loadOrders, profile?.id, storageLoading]);

  // FlatList fires onEndReached more than once, so a page is only asked for
  // while nothing else is in flight.
  const handleLoadMore = () => {
    if (loading || loadingMore || refreshing || !hasMore) {
      return;
    }
    loadOrders(page + 1, 'append');
  };

  const handleRefresh = () => {
    if (loadingMore) {
      return;
    }
    loadOrders(ORDERS_FIRST_PAGE, 'refresh');
  };

  const handleNotification = () => {
    // Notifications screen is not available yet.
    Toast.show({
      type: 'normalToast',
      props: { msg: 'No new notifications.' },
    });
  };

  // One row per ordered item, each carrying the date of its order.
  const rows = toOrderRows(orders);

  const OrderRow = ({ item }: any) => {
    const description = item?.description || '';
    const slotLabel = item?.booking?.slot_label || '';
    const duration = item?.booking?.total_minutes || '';

    const isExpanded = expandedId === item?.rowKey;
    const isLongDescription = description?.length > DESCRIPTION_LIMIT;
    const orderDate = formatOrderDate(item?.order_date);
    // console.log(item, 'item');
    return (
      <View style={styles.row}>
        <Image
          source={
            item?.image
              ? { uri: item?.image }
              : require('@assets/images/business.png')
          }
          style={styles.image}
        />
        <View style={styles.infoContainer}>
          <CustomText numberOfLines={1} style={styles.name}>
            {item?.name}
          </CustomText>
          {!!description && (
            <Text style={styles.description}>
              {isLongDescription && !isExpanded
                ? `${description?.slice(0, DESCRIPTION_LIMIT)?.trim()}... `
                : `${description} `}
              {isLongDescription && (
                <Text
                  onPress={() =>
                    setExpandedId(isExpanded ? null : item?.rowKey)
                  }
                  style={styles.readMoreText}
                >
                  {isExpanded ? 'Less' : 'More...'}
                </Text>
              )}
            </Text>
          )}
          {!!slotLabel && (
            <CustomText style={styles.orderDate}>
              {duration ? `${slotLabel} · ${duration} min` : slotLabel}
            </CustomText>
          )}
          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              {!!item?.actual_price && (
                <CustomText style={styles.actualPrice}>
                  {`₹${item?.actual_price}`}
                </CustomText>
              )}
              <CustomText style={styles.price}>{`₹${item?.price}`}</CustomText>
            </View>
            {!!orderDate && (
              <CustomText style={styles.orderDate}>
                {`Order date: ${orderDate}`}
              </CustomText>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <Wrapper>
      <CustomHeader
        title="Order history"
        left={true}
        onBack={goBack}
        right={true}
        right1={true}
        rightIcon1={Notification}
        onPressRight1={handleNotification}
      />

      <View style={styles.tabContainer}>
        {CatalogTabData?.map((tab: string) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                isActive ? styles.tabActive : styles.tabInactive,
              ]}
            >
              <CustomText
                style={isActive ? styles.tabTextActive : styles.tabTextInactive}
              >
                {tab}
              </CustomText>
            </TouchableOpacity>
          );
        })}
      </View>

      {storageLoading || loading ? (
        <View style={styles.listContent}>
          <VendorItemsSkeleton
            service={activeTab === 'Services'}
            accessibilityLabel="Loading your order history"
          />
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item: any) => String(item?.rowKey)}
          renderItem={({ item }) => <OrderRow item={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={<EmptyData />}
          onEndReachedThreshold={0.4}
          onEndReached={handleLoadMore}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.White}
              colors={[Colors.Primary]}
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={Colors.White} />
              </View>
            ) : null
          }
        />
      )}
    </Wrapper>
  );
};

export default MyOrders;

const styles = StyleSheet.create({
  tabContainer: {
    width: '92%',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    marginTop: screenWidth * 0.03,
    marginBottom: screenWidth * 0.04,
  },
  tab: {
    flex: 1,
    height: screenWidth * 0.13,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: Colors.Primary,
  },
  tabInactive: {
    backgroundColor: Colors.Grey,
  },
  tabTextActive: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    color: Colors.White,
  },
  tabTextInactive: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
    color: Colors.Black_60,
  },
  listContent: {
    width: '92%',
    alignSelf: 'center',
    paddingBottom: screenWidth * 0.05,
  },
  footerLoader: {
    paddingVertical: screenWidth * 0.04,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.Black_60,
  },
  row: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    paddingVertical: screenWidth * 0.035,
  },
  image: {
    width: screenWidth * 0.2,
    height: screenWidth * 0.2,
    borderRadius: 4,
    resizeMode: 'cover',
    backgroundColor: Colors.Black_80,
  },
  infoContainer: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
  },
  description: {
    fontSize: fontSize.h11,
    fontFamily: Regular,
    color: Colors.Black_30,
    lineHeight: 18,
  },
  readMoreText: {
    fontSize: fontSize.h11,
    fontFamily: Medium,
    color: Colors.Primary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.02,
  },
  actualPrice: {
    fontSize: fontSize.h16,
    fontFamily: Medium,
    color: Colors.Primary,
    textDecorationLine: 'line-through',
  },
  price: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
  },
  orderDate: {
    fontSize: fontSize.h12,
    fontFamily: Regular,
    color: Colors.White,
  },
});
