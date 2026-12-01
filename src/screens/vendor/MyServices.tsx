import React, { FC, useEffect, useState } from 'react';
import {
  BackHandler,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import Toast from 'react-native-toast-message';
import Wrapper from '@components/globle/Wrapper';
import CustomText from '@components/globle/CustomText';
import CustomButton from '@components/globle/CustomButton';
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
import useVendorItems from '@utils/useVendorItems';
import { Delete, Left, Notification } from '@assets/icons/svg';
import { handleSvgIcon } from '@utils/globle';
import { goBack, navigate } from '@utils/navigationUtils';

// Characters kept while a description is collapsed, "More..." follows inline.
const DESCRIPTION_LIMIT = 95;

const MyServices: FC = () => {
  const {
    items: services,
    loading,
    error,
    refresh,
    toggleItem,
    updating,
    deleteService,
  } = useVendorItems('service');
  const [expandedId, setExpandedId] = useState<number | null>(null);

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

  const ServiceRow = ({ item }: any) => {
    const description = item?.description || '';
    const isExpanded = expandedId === item?.id;
    const isLongDescription = description?.length > DESCRIPTION_LIMIT;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={updating}
        onPress={() => navigate('AddService', { service: item })}
        style={styles.row}
      >
        <Image
          source={
            item?.image
              ? { uri: item?.image }
              : require('@assets/images/business.png')
          }
          style={styles.image}
        />
        <View style={styles.infoContainer}>
          <View style={styles.titleRow}>
            <CustomText numberOfLines={1} style={styles.name}>
              {item?.name}
            </CustomText>
            <CustomText style={styles.editText}>Edit</CustomText>
            <TouchableOpacity
              disabled={loading || updating}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.name}`}
              style={styles.deleteButton}
              onPress={event => {
                event.stopPropagation();
                Alert.alert(
                  'Delete service?',
                  `Delete "${item.name}"? It will be removed from your service listings.`,
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Delete',
                      style: 'destructive',
                      onPress: () => deleteService(item.id),
                    },
                  ],
                );
              }}
            >
              <SvgXml
                xml={handleSvgIcon({
                  iconColor: Colors.Primary,
                  iconName: Delete,
                })}
                width={20}
                height={20}
              />
            </TouchableOpacity>
          </View>
          {!!description && (
            <Text style={styles.description}>
              {isLongDescription && !isExpanded
                ? `${description?.slice(0, DESCRIPTION_LIMIT)?.trim()}... `
                : `${description} `}
              {isLongDescription && (
                <Text
                  onPress={e => {
                    e.stopPropagation();
                    setExpandedId(isExpanded ? null : item?.id);
                  }}
                  style={styles.readMoreText}
                >
                  {isExpanded ? 'Less' : 'More...'}
                </Text>
              )}
            </Text>
          )}
          {!!(item?.duration_label || item?.duration_minutes) && (
            <CustomText style={styles.duration}>
              {`Duration: ${
                item?.duration_label || `${item?.duration_minutes} min`
              }`}
            </CustomText>
          )}
          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              {!!item?.actual_price && item?.actual_price !== item?.price && (
                <CustomText style={styles.actualPrice}>
                  {`₹${item?.actual_price}`}
                </CustomText>
              )}
              <CustomText style={styles.price}>{`₹${item?.price}`}</CustomText>
            </View>
            <Switch
              value={!!item?.isActive}
              disabled={loading || updating}
              onValueChange={value => toggleItem(item.id, value)}
              accessibilityLabel="Item active status"
              thumbColor={Colors.White}
              trackColor={{ false: Colors.Black_80, true: '#22C55E' }}
              ios_backgroundColor={Colors.Black_80}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Wrapper>
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => goBack()}
          style={styles.backButton}
        >
          <SvgXml
            xml={handleSvgIcon({ iconColor: Colors.White, iconName: Left })}
            width={screenWidth * 0.05}
            height={screenWidth * 0.05}
          />
        </TouchableOpacity>
        <CustomText style={styles.headerTitle}>My Services</CustomText>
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

      <FlatList
        data={services}
        refreshing={loading && services.length > 0}
        onRefresh={refresh}
        keyExtractor={(item: any) => String(item?.id)}
        renderItem={({ item }) => <ServiceRow item={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          error ? (
            <TouchableOpacity onPress={refresh} accessibilityRole="button">
              <CustomText>{error} Tap to retry.</CustomText>
            </TouchableOpacity>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <VendorItemsSkeleton service />
          ) : error ? null : (
            <EmptyData />
          )
        }
      />

      <View style={styles.footer}>
        <CustomButton
          title="Add Service"
          onPress={() => navigate('AddService')}
          style={styles.addButton}
          textStyle={styles.addButtonText}
        />
      </View>
    </Wrapper>
  );
};

export default MyServices;

const styles = StyleSheet.create({
  deleteButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    width: '92%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: screenWidth * 0.15,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: SemiBold,
    fontSize: fontSize.h18,
    marginLeft: screenWidth * 0.03,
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
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    flex: 1,
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
  },
  editText: {
    fontSize: fontSize.h12,
    fontFamily: Medium,
    color: Colors.Primary,
    marginLeft: 8,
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
  duration: {
    fontSize: fontSize.h12,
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
