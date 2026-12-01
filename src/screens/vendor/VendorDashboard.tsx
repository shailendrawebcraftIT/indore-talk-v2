import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import Toast from 'react-native-toast-message';
import Wrapper from '@components/globle/Wrapper';
import CustomText from '@components/globle/CustomText';
import EmptyData from '@components/globle/EmptyData';
import { Colors } from '@constants/Colors';
import {
  fontSize,
  Medium,
  Regular,
  screenWidth,
  SemiBold,
} from '@constants/Scaling';
import { VendorMenuData, VendorTabData } from '@constants/Data';
import {
  Location,
  Notification,
  OrderIcon,
  Right,
  Setting,
  Time,
} from '@assets/icons/svg';
import {
  fetchVendorDashboard,
  getMenuSubTitle,
  updateVendorStatus,
} from '@features/vendorService';
import useStorage from '@utils/useStorage';
import { handleSvgIcon } from '@utils/globle';
import { goBack, navigate } from '@utils/navigationUtils';

// Menu rows carry an icon key, the actual svg lives here so the data stays plain.
const MenuIcons: { [key: string]: string } = {
  setting: Setting,
  time: Time,
  order: OrderIcon,
};

const SkeletonBlock = ({
  width,
  height,
  round = false,
}: {
  width: number;
  height: number;
  round?: boolean;
}) => (
  <ShimmerPlaceholder
    LinearGradient={LinearGradient}
    shimmerColors={['#1C1C1C', '#2E2E2E', '#1C1C1C']}
    width={screenWidth * width}
    height={screenWidth * height}
    style={round ? styles.skeletonRound : styles.skeletonBlock}
  />
);

const DashboardSkeleton = () => (
  <ScrollView
    showsVerticalScrollIndicator={false}
    contentContainerStyle={styles.scrollContent}
  >
    <View
      style={styles.container}
      accessible
      accessibilityLabel="Loading vendor dashboard"
      accessibilityState={{ busy: true }}
    >
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={[styles.card, styles.businessCard]}>
          <SkeletonBlock width={0.12} height={0.12} round />
          <View style={[styles.businessInfo, styles.skeletonLines]}>
            <SkeletonBlock width={0.34} height={0.045} />
            <SkeletonBlock width={0.25} height={0.03} />
          </View>
          <SkeletonBlock width={0.12} height={0.065} round />
        </View>
        <View style={[styles.card, styles.revenueCard, styles.skeletonLines]}>
          <SkeletonBlock width={0.32} height={0.075} />
          <SkeletonBlock width={0.24} height={0.03} />
        </View>
        <View style={styles.statRow}>
          {[0, 1].map(index => (
            <View
              key={index}
              style={[styles.card, styles.statCard, styles.skeletonLines]}
            >
              <SkeletonBlock width={0.12} height={0.065} />
              <SkeletonBlock width={0.24} height={0.03} />
            </View>
          ))}
        </View>
        <View style={styles.tabContainer}>
          <SkeletonBlock width={0.445} height={0.12} />
          <SkeletonBlock width={0.445} height={0.12} />
        </View>
        {[0, 1].map(index => (
          <View key={index} style={[styles.card, styles.menuRow]}>
            <View style={styles.menuLeft}>
              <SkeletonBlock width={0.065} height={0.065} />
              <View style={styles.skeletonLines}>
                <SkeletonBlock width={0.32} height={0.045} />
                <SkeletonBlock width={0.18} height={0.03} />
              </View>
            </View>
            <SkeletonBlock width={0.035} height={0.04} />
          </View>
        ))}
        <View style={styles.sectionTitle}>
          <SkeletonBlock width={0.38} height={0.045} />
        </View>
        {[0, 1, 2].map(index => (
          <View key={index} style={[styles.card, styles.recentRow]}>
            <View style={styles.skeletonLines}>
              <SkeletonBlock width={0.33} height={0.04} />
              <SkeletonBlock width={0.46} height={0.03} />
            </View>
            <SkeletonBlock width={0.15} height={0.045} />
          </View>
        ))}
      </View>
    </View>
  </ScrollView>
);

const VendorDashboard: FC = () => {
  const { profile, loading: profileLoading } = useStorage();
  const [activeTab, setActiveTab] = useState<string>(VendorTabData[0]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const statusRequestPending = useRef(false);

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

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchVendorDashboard({
        user_id: profile?.id,
        login_type: profile?.social_provider?.login_type || 'mobile',
      });
      /* console.log(data, 'data'); */

      setDashboard(data);
      setIsOpen(!!data?.business?.isOpen);
    } catch (error) {
      setDashboard(null);
      Toast.show({
        type: 'normalToast',
        props: {
          msg: error instanceof Error ? error.message : 'Unable to load dashboard.',
        },
      });
    } finally {
      setLoading(false);
    }
  }, [profile]);

  // useStorage reads the profile asynchronously, so the call waits for it.
  // Without a stored profile there is no vendor to load - stop the spinner.
  useEffect(() => {
    if (profileLoading) {
      return;
    }
    if (profile?.id) {
      loadDashboard();
      return;
    }
    setLoading(false);
  }, [profile, profileLoading, loadDashboard]);

  // The tab name is the key of both the static rows and the recent list.
  // @ts-ignore
  const section = VendorMenuData[activeTab];
  const business = dashboard?.business;
  const counts = dashboard?.counts;
  const recent = dashboard?.recentByTab?.[activeTab] || [];

  const handleStatusChange = async (nextIsOpen: boolean) => {
    if (statusRequestPending.current || !profile?.id || !business) {
      return;
    }

    const previousIsOpen = isOpen;
    statusRequestPending.current = true;
    setUpdatingStatus(true);
    setIsOpen(nextIsOpen);
    try {
      const data = await updateVendorStatus({
        user_id: profile.id,
        is_open: nextIsOpen,
      });
      setIsOpen(data.is_open);
      setDashboard((current: any) => ({
        ...current,
        business: {
          ...current.business,
          is_open: data.is_open,
          isOpen: data.is_open,
        },
      }));
    } catch {
      setIsOpen(previousIsOpen);
      Toast.show({
        type: 'normalToast',
        props: { msg: 'Unable to update business status. Please try again.' },
      });
    } finally {
      statusRequestPending.current = false;
      setUpdatingStatus(false);
    }
  };

  // The inner vendor screens are not built yet, keep the rows honest till then.
  const onSelectMenu = (item: any) => {
    if (item?.route) {
      navigate(item?.route);
      return;
    }
    Toast.show({
      type: 'normalToast',
      props: { msg: `${item?.title} coming soon.` },
    });
  };

  const Header = () => (
    <View style={styles.header}>
      <CustomText style={styles.headerTitle}>Dashboard</CustomText>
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
  );

  const BusinessCard = () => (
    <View style={[styles.card, styles.businessCard]}>
      <Image
        source={
          business?.image
            ? { uri: business?.image }
            : require('@assets/images/business.png')
        }
        style={styles.businessImage}
      />
      <View style={styles.businessInfo}>
        <CustomText numberOfLines={1} style={styles.businessName}>
          {business?.name}
        </CustomText>
        <View style={styles.locationRow}>
          <SvgXml
            xml={handleSvgIcon({
              iconColor: Colors.White,
              iconName: Location,
            })}
            width={screenWidth * 0.035}
            height={screenWidth * 0.035}
          />
          <CustomText numberOfLines={1} style={styles.businessLocation}>
            {business?.location}
          </CustomText>
        </View>
      </View>
      <Switch
        value={isOpen}
        onValueChange={handleStatusChange}
        disabled={updatingStatus || !business || !profile?.id}
        accessibilityLabel="Business open for orders"
        thumbColor={Colors.White}
        trackColor={{ false: Colors.Black_80, true: '#22C55E' }}
        ios_backgroundColor={Colors.Black_80}
      />
    </View>
  );

  const StatCard = ({ value, label, style }: any) => (
    <View style={[styles.card, styles.statCard, style]}>
      <CustomText style={styles.statValue}>{value}</CustomText>
      <CustomText style={styles.statLabel}>{label}</CustomText>
    </View>
  );

  const MenuRow = ({ item }: any) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelectMenu(item)}
      style={[styles.card, styles.menuRow]}
    >
      <View style={styles.menuLeft}>
        <SvgXml
          xml={handleSvgIcon({
            iconColor: Colors.Primary,
            iconName: MenuIcons[item?.icon],
          })}
          width={screenWidth * 0.065}
          height={screenWidth * 0.065}
        />
        <View>
          <CustomText style={styles.menuTitle}>{item?.title}</CustomText>
          <CustomText style={styles.menuSubTitle}>
            {getMenuSubTitle(item?.id, counts)}
          </CustomText>
        </View>
      </View>
      <SvgXml
        xml={handleSvgIcon({ iconColor: Colors.White, iconName: Right })}
        width={screenWidth * 0.04}
        height={screenWidth * 0.04}
      />
    </TouchableOpacity>
  );

  const RecentRow = ({ item }: any) => (
    <View style={[styles.card, styles.recentRow]}>
      <View style={styles.recentInfo}>
        <CustomText numberOfLines={1} style={styles.recentName}>
          {item?.name}
        </CustomText>
        <CustomText numberOfLines={1} style={styles.recentDetail}>
          {item?.detail}
        </CustomText>
      </View>
      <CustomText style={styles.recentAmount}>{`₹${item?.amount}`}</CustomText>
    </View>
  );

  if (profileLoading || loading) {
    return (
      <Wrapper>
        <Header />
        <DashboardSkeleton />
      </Wrapper>
    );
  }

  // if (!dashboard) {
  //   return (
  //     <Wrapper>
  //       <Header />
  //       <EmptyData />
  //     </Wrapper>
  //   );
  // }

  return (
    <Wrapper>
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.container}>
          <BusinessCard />

          <View style={[styles.card, styles.revenueCard]}>
            <CustomText style={styles.revenueValue}>
              {`₹${dashboard?.revenue?.amount}`}
            </CustomText>
            <CustomText style={styles.statLabel}>
              {dashboard?.revenue?.label}
            </CustomText>
          </View>

          <View style={styles.statRow}>
            <StatCard value={counts?.services?.total} label="Total Services" />
            <StatCard value={counts?.products?.total} label="Total Products" />
          </View>

          <View style={styles.tabContainer}>
            {VendorTabData?.map((tab: string) => {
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
                    style={
                      isActive ? styles.tabTextActive : styles.tabTextInactive
                    }
                  >
                    {tab}
                  </CustomText>
                </TouchableOpacity>
              );
            })}
          </View>

          {section?.menu?.map((item: any) => (
            <MenuRow key={item?.id} item={item} />
          ))}

          <CustomText style={styles.sectionTitle}>
            {section?.recentTitle}
          </CustomText>
          {recent?.length ? (
            recent?.map((item: any) => <RecentRow key={item?.id} item={item} />)
          ) : (
            <EmptyData />
          )}
        </View>
      </ScrollView>
    </Wrapper>
  );
};

export default VendorDashboard;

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
    fontFamily: SemiBold,
    fontSize: fontSize.h18,
  },
  scrollContent: {
    paddingBottom: screenWidth * 0.1,
  },
  container: {
    width: '92%',
    alignSelf: 'center',
  },
  skeletonBlock: {
    borderRadius: 4,
  },
  skeletonRound: {
    borderRadius: 100,
  },
  skeletonLines: {
    gap: screenWidth * 0.018,
  },
  card: {
    borderWidth: 1,
    borderColor: Colors.Black_80,
    borderRadius: 8,
    padding: screenWidth * 0.035,
  },
  businessCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.03,
  },
  businessImage: {
    width: screenWidth * 0.12,
    height: screenWidth * 0.12,
    borderRadius: 100,
  },
  businessInfo: {
    flex: 1,
    gap: 2,
  },
  businessName: {
    fontFamily: SemiBold,
    fontSize: fontSize.h16,
    color: Colors.Primary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  businessLocation: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
    color: Colors.Black_30,
  },
  revenueCard: {
    alignItems: 'center',
    marginTop: screenWidth * 0.03,
    paddingVertical: screenWidth * 0.045,
  },
  revenueValue: {
    fontFamily: SemiBold,
    fontSize: fontSize.h26,
    color: Colors.Primary,
  },
  statRow: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    marginTop: screenWidth * 0.03,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: screenWidth * 0.04,
  },
  statValue: {
    fontFamily: SemiBold,
    fontSize: fontSize.h22,
    color: Colors.Primary,
  },
  statLabel: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
    color: Colors.Black_30,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
    marginVertical: screenWidth * 0.04,
  },
  tab: {
    flex: 1,
    height: screenWidth * 0.12,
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
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: screenWidth * 0.03,
    paddingVertical: screenWidth * 0.04,
  },
  menuLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.035,
  },
  menuTitle: {
    fontFamily: Medium,
    fontSize: fontSize.h16,
  },
  menuSubTitle: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
    color: Colors.Black_30,
  },
  sectionTitle: {
    fontFamily: SemiBold,
    fontSize: fontSize.h16,
    marginTop: screenWidth * 0.02,
    marginBottom: screenWidth * 0.03,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: screenWidth * 0.03,
    paddingVertical: screenWidth * 0.035,
  },
  recentInfo: {
    flex: 1,
    gap: 2,
  },
  recentName: {
    fontFamily: Medium,
    fontSize: fontSize.h14,
  },
  recentDetail: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
    color: Colors.Black_30,
  },
  recentAmount: {
    fontFamily: SemiBold,
    fontSize: fontSize.h16,
    color: Colors.Primary,
  },
});
