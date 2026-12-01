import React, { FC, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import Toast from 'react-native-toast-message';
import Wrapper from '@components/globle/Wrapper';
import CustomText from '@components/globle/CustomText';
import EmptyData from '@components/globle/EmptyData';
import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import useOrderHistory from '@utils/useOrderHistory';
import { orderHistoryItems } from '@features/vendorOrderHistory';
import VendorItemsSkeleton from '@components/ui/VendorItemsSkeleton';
const VendorOrderFilterData = ['Last 7 days', 'Last 30 days'];
import { Left, Location, Notification } from '@assets/icons/svg';
import { handleSvgIcon } from '@utils/globle';
import { goBack } from '@utils/navigationUtils';

const OrderHistory: FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>(
    VendorOrderFilterData[0],
  );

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

  const {
    orders: history,
    loading,
    loadingMore,
    error,
    hasMore,
    refresh,
    loadMore,
    retry,
  } = useOrderHistory();
  const orders = orderHistoryItems(
    history,
    activeFilter === VendorOrderFilterData[0] ? 7 : 30,
  );
  // console.log(orders, 'orders');
  // Keep looking when the loaded page has no matching rows.
  const findingOrders = orders.length === 0 && hasMore && !error;
  useEffect(() => {
    if (findingOrders && !loading && !loadingMore) {
      loadMore();
    }
  }, [findingOrders, loading, loadingMore, loadMore]);

  const OrderRow = ({ item }: any) => (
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
        <View style={styles.priceContainer}>
          {!!item?.actual_price && item?.actual_price !== item?.price && (
            <CustomText style={styles.actualPrice}>
              {`₹${item?.actual_price}`}
            </CustomText>
          )}
          <CustomText style={styles.price}>{`₹${item?.price}`}</CustomText>
        </View>
        <CustomText numberOfLines={1} style={styles.customerText}>
          {[item?.customerName, item?.customerMobile]
            .filter(Boolean)
            .join(' - ')}
        </CustomText>

        {typeof item?.customerAddress === 'string' &&
          !!item.customerAddress.trim() && (
            <View style={styles.addressRow}>
              <SvgXml
                xml={handleSvgIcon({
                  iconColor: Colors.White,
                  iconName: Location,
                })}
                width={screenWidth * 0.035}
                height={screenWidth * 0.035}
              />
              <CustomText numberOfLines={1} style={styles.addressText}>
                {item?.customerAddress}
              </CustomText>
            </View>
          )}
        {/* <CustomText
          style={styles.customerText}
        >{`${item.placedAt} · Qty ${item.quantity}`}</CustomText> */}
      </View>
    </View>
  );

  return (
    <Wrapper>
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => goBack()}>
          <SvgXml
            xml={handleSvgIcon({ iconColor: Colors.White, iconName: Left })}
            width={screenWidth * 0.05}
            height={screenWidth * 0.05}
          />
        </TouchableOpacity>
        <CustomText style={styles.headerTitle}>Order History</CustomText>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            Toast.show({
              type: 'normalToast',
              props: { msg: 'No new notifications.' },
            })
          }
        >
          <SvgXml
            xml={handleSvgIcon({
              iconColor: Colors.White,
              iconName: Notification,
            })}
            width={screenWidth * 0.06}
            height={screenWidth * 0.06}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        {VendorOrderFilterData?.map((filter: string) => {
          const isActive = activeFilter === filter;
          return (
            <TouchableOpacity
              activeOpacity={0.7}
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[styles.filter, isActive && styles.filterActive]}
            >
              <CustomText
                style={isActive ? styles.filterTextActive : styles.filterText}
              >
                {filter}
              </CustomText>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={orders}
        refreshing={loading && orders.length > 0}
        onRefresh={refresh}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        keyExtractor={(item: any) => item.rowKey}
        renderItem={({ item }) => <OrderRow item={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          error ? (
            <TouchableOpacity onPress={retry}>
              <CustomText>{error} Tap to retry.</CustomText>
            </TouchableOpacity>
          ) : null
        }
        ListEmptyComponent={
          loading || loadingMore || findingOrders ? (
            <VendorItemsSkeleton />
          ) : error ? null : (
            <EmptyData />
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator color={Colors.Primary} />
          ) : hasMore && !loading && !error ? (
            <TouchableOpacity onPress={loadMore} accessibilityRole="button">
              <CustomText>Load more orders</CustomText>
            </TouchableOpacity>
          ) : null
        }
      />
    </Wrapper>
  );
};

export default OrderHistory;

const styles = StyleSheet.create({
  header: {
    width: '92%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: screenWidth * 0.15,
  },
  headerTitle: {
    flex: 1,
    fontFamily: SemiBold,
    fontSize: fontSize.h18,
    marginLeft: screenWidth * 0.03,
  },
  filterContainer: {
    width: '92%',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    marginTop: screenWidth * 0.02,
    marginBottom: screenWidth * 0.04,
  },
  filter: {
    flex: 1,
    height: screenWidth * 0.13,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.Grey,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  // The design keeps both chips grey, the red outline marks the selected one.
  filterActive: {
    // borderColor: Colors.Primary,
  },
  filterText: {
    fontFamily: Regular,
    fontSize: fontSize.h16,
    color: Colors.Black_60,
  },
  filterTextActive: {
    fontFamily: SemiBold,
    fontSize: fontSize.h16,
    color: Colors.Black_60,
  },
  listContent: {
    width: '92%',
    alignSelf: 'center',
    paddingBottom: screenWidth * 0.05,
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
  },
  name: {
    fontFamily: SemiBold,
    fontSize: fontSize.h16,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.02,
  },
  actualPrice: {
    fontFamily: Regular,
    fontSize: fontSize.h16,
    color: Colors.Primary,
    textDecorationLine: 'line-through',
  },
  price: {
    fontFamily: SemiBold,
    fontSize: fontSize.h16,
  },
  customerText: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
    color: Colors.Black_30,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addressText: {
    flex: 1,
    fontFamily: Regular,
    fontSize: fontSize.h12,
    color: Colors.Black_30,
  },
  footer: {
    width: '92%',
    alignSelf: 'center',
    paddingVertical: screenWidth * 0.03,
  },
  addButton: {
    height: screenWidth * 0.13,
    backgroundColor: Colors.Primary,
    borderRadius: 6,
  },
  addButtonText: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
  },
});
