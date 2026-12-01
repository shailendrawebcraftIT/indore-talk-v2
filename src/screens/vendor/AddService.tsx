import { durationToMinutes, minutesToDurationLabel } from '@utils/serviceDuration';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import Toast from 'react-native-toast-message';
import Wrapper from '@components/globle/Wrapper';
import CustomText from '@components/globle/CustomText';
import CustomButton from '@components/globle/CustomButton';
import CustomDropdown from '@components/ui/Dropdown';
import VendorInput from '@components/vendor/VendorInput';
import ImagePickerModal from '@components/vendor/ImagePickerModal';
import { Colors } from '@constants/Colors';
import { fontSize, Regular, screenWidth, SemiBold } from '@constants/Scaling';
import { VendorServiceDurationData } from '@constants/Data';
import { Camera, Left, Notification } from '@assets/icons/svg';
import { handleSvgIcon } from '@utils/globle';
import { pickImage } from '@utils/imagePicker';
import { goBack } from '@utils/navigationUtils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { fetchVendorCategories } from '@features/vendorCategories';
import {
  createVendorService,
  fetchVendorDashboard,
  updateVendorService,
} from '@features/vendorService';

const DESCRIPTION_WORD_LIMIT = 300;

const countWords = (text: string) =>
  text?.trim() ? text.trim().split(/\s+/).length : 0;

const LOCATION_OPTIONS = ['At Vendor (In-Store)', 'At Customer (Home Service)'];
const LOCATION_TYPE_MAP: Record<string, string> = {
  'At Vendor (In-Store)': 'at_vendor',
  'At Customer (Home Service)': 'at_customer',
};
const LOCATION_LABEL_MAP: Record<string, string> = {
  at_vendor: 'At Vendor (In-Store)',
  at_customer: 'At Customer (Home Service)',
};

const AddService: FC<any> = ({ route }) => {
  const service = route?.params?.service;
  const isEdit = !!service?.id;

  const [image, setImage] = useState<any>(
    service?.image
      ? typeof service.image === 'string'
        ? { uri: service.image }
        : service.image
      : null,
  );
  const [pickerVisible, setPickerVisible] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(
    service
      ? [true, 1, '1'].includes(service?.is_active ?? service?.isActive)
      : true,
  );
  const [name, setName] = useState<string>(service?.name || '');
  const [category, setCategory] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);

  const initialMrp =
    service?.mrp_price != null
      ? String(service.mrp_price)
      : service?.actual_price != null
      ? String(service.actual_price)
      : service?.price != null
      ? String(service.price)
      : '';

  const initialSale =
    service?.sale_price != null
      ? String(service.sale_price)
      : service?.actual_price != null &&
        service?.price != null &&
        service.actual_price !== service.price
      ? String(service.price)
      : '';

  const [specialPrice, setSpecialPrice] = useState<string>(initialSale);
  const [price, setPrice] = useState<string>(initialMrp);
  const [description, setDescription] = useState<string>(
    service?.description || '',
  );
  const [duration, setDuration] = useState<string>(
    service?.duration_minutes
      ? minutesToDurationLabel(service.duration_minutes)
      : service?.duration || '',
  );
  const [locationType, setLocationType] = useState<string>(
    service?.location_type || 'at_vendor',
  );

  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    (async () => {
      try {
        const fetchedCategories = await fetchVendorCategories(
          'service',
          controller.signal,
        );
        if (!active) return;
        setCategories(fetchedCategories);
        if (service) {
          const catId =
            service.category_id ?? service.category?.id ?? service.category;
          const matched = fetchedCategories.find(
            (c: any) => String(c.id) === String(catId),
          );
          if (matched) setCategory(matched);
        }
      } catch (error) {
        /* console.log(JSON.stringify(error), 'error'); */
        if (!active) return;
        Toast.show({
          type: 'normalToast',
          props: {
            msg:
              error instanceof Error
                ? error.message
                : 'Unable to load categories.',
          },
        });
      }
    })();
    return () => {
      active = false;
      controller.abort();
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

  const onPickImage = async (source: 'camera' | 'gallery') => {
    const asset = await pickImage(source);
    if (asset) {
      setImage(asset);
    }
  };

  const onChangeDescription = (text: string) => {
    if (countWords(text) > DESCRIPTION_WORD_LIMIT) {
      return;
    }
    setDescription(text);
  };

  const onSubmit = async () => {
    if (pending.current) return;
    const newErrors: any = {};

    if (!isEdit && !image?.uri?.trim()) {
      newErrors.image = 'Please select a service picture.';
    }

    if (!name?.trim()) {
      newErrors.name = 'Please enter the service name.';
    }
    if (!price?.trim()) {
      newErrors.price = 'Please enter the price.';
    }
    if (
      !!specialPrice?.trim() &&
      !!price?.trim() &&
      Number(specialPrice) >= Number(price)
    ) {
      newErrors.specialPrice = 'Special price must be less than the price.';
    }
    setErrors(newErrors);

    if (Object.keys(newErrors)?.length > 0) {
      Toast.show({
        type: 'normalToast',
        props: { msg: newErrors[Object.keys(newErrors)[0]] },
      });
      return;
    }

    pending.current = true;
    setSubmitting(true);
    try {
      const [raw, token] = await Promise.all([
        AsyncStorage.getItem('profile'),
        AsyncStorage.getItem('access_token'),
      ]);
      const profile = raw ? JSON.parse(raw) : null;
      if (!profile?.id || !token)
        throw new Error(
          `Please sign in to ${isEdit ? 'update' : 'add'} a service.`,
        );
      const dashboard = await fetchVendorDashboard({
        user_id: profile.id,
        login_type: profile.social_provider?.login_type || 'mobile',
      });
      const businessId = dashboard?.business?.id;
      if (!businessId)
        throw new Error('Unable to load your business. Please try again.');

      const durationMinutes = duration
        ? durationToMinutes(duration)
        : undefined;

      const payload = {
        ...(image?.uri ? { image } : {}),
        user_id: profile.id,
        login_type: profile.social_provider?.login_type || 'mobile',
        name: name.trim(),
        mrp_price: price.trim(),
        ...(specialPrice.trim() ? { sale_price: specialPrice.trim() } : {}),
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(category ? { category_id: category.id } : {}),
        ...(durationMinutes ? { duration_minutes: durationMinutes } : {}),
        location_type: locationType,
        business_id: businessId,
        is_active: isActive ? (1 as const) : (0 as const),
      };

      if (isEdit) {
        await updateVendorService(service.id, payload);
        Toast.show({
          type: 'successToast',
          props: { msg: 'Service updated successfully.' },
        });
      } else {
        await createVendorService(payload);
        Toast.show({
          type: 'successToast',
          props: { msg: 'Service added successfully.' },
        });
      }
      goBack();
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
        ? error.message
        : isEdit
        ? 'Unable to update service.'
        : 'Unable to add service.';
      /* console.log(message, 'message'); */
      Toast.show({ type: 'normalToast', props: { msg: message } });
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  };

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
        <CustomText style={styles.headerTitle}>
          {isEdit ? 'Edit Service' : 'Add Service'}
        </CustomText>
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

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.container}>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={submitting}
              onPress={() => setPickerVisible(true)}
              style={[
                styles.uploadBox,
                !!errors?.image && styles.uploadBoxError,
              ]}
            >
              {image?.uri ? (
                <>
                  <Image
                    source={{ uri: image?.uri }}
                    style={styles.uploadedImage}
                  />
                  <View style={styles.changeBadge}>
                    <CustomText style={styles.changeBadgeText}>
                      Change Picture
                    </CustomText>
                  </View>
                </>
              ) : (
                <>
                  <SvgXml
                    xml={handleSvgIcon({
                      iconColor: Colors.Black_60,
                      iconName: Camera,
                    })}
                    width={screenWidth * 0.13}
                    height={screenWidth * 0.13}
                  />
                  <CustomText style={styles.uploadText}>
                    Upload Picture
                  </CustomText>
                  <CustomText style={styles.uploadText}>
                    {isEdit
                      ? 'Choose a service picture'
                      : 'Choose a service picture (required)'}
                  </CustomText>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.statusRow}>
              <CustomText style={styles.statusText}>Status</CustomText>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                thumbColor={Colors.White}
                trackColor={{ false: Colors.Black_80, true: '#22C55E' }}
                ios_backgroundColor={Colors.Black_80}
              />
            </View>

            <VendorInput
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder="Service Name"
              error={errors?.name}
            />

            <View style={styles.dropdownContainer}>
              <CustomDropdown
                label="Category (optional)"
                placeholder="Service Category"
                value={category?.name}
                items={categories.map(entry => entry.name)}
                onSelect={(value: string) =>
                  setCategory(categories.find(entry => entry.name === value))
                }
              />
            </View>

            <View style={styles.priceRow}>
              <VendorInput
                label="Special price"
                value={specialPrice}
                onChangeText={setSpecialPrice}
                keyboardType="numeric"
                error={errors?.specialPrice}
                style={styles.priceInput}
              />
              <VendorInput
                label="Price"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                error={errors?.price}
                style={styles.priceInput}
              />
            </View>

            <VendorInput
              label="Description"
              value={description}
              onChangeText={onChangeDescription}
              placeholder="Describe your service"
              multiline
              hint={`Maximum ${DESCRIPTION_WORD_LIMIT} words only`}
            />

            <View style={styles.dropdownContainer}>
              <CustomDropdown
                label="Duration (optional)"
                placeholder="Select Duration"
                value={duration}
                items={VendorServiceDurationData}
                onSelect={(item: string) => setDuration(item)}
              />
            </View>

            <View style={styles.dropdownContainer}>
              <CustomDropdown
                label="Location Type"
                placeholder="Select Location Type"
                value={
                  LOCATION_LABEL_MAP[locationType] ||
                  LOCATION_LABEL_MAP.at_vendor
                }
                items={LOCATION_OPTIONS}
                onSelect={(item: string) =>
                  setLocationType(LOCATION_TYPE_MAP[item] || 'at_vendor')
                }
              />
            </View>

            <CustomButton
              title={
                submitting
                  ? isEdit
                    ? 'Updating Service...'
                    : 'Adding Service...'
                  : isEdit
                  ? 'Update Service'
                  : 'Add Service'
              }
              disabled={submitting}
              onPress={onSubmit}
              style={styles.submitButton}
              textStyle={styles.submitButtonText}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Kept mounted so the sheet can finish hiding before the picker opens. */}
      <ImagePickerModal
        modalVisible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={onPickImage}
        onRemove={image?.uri ? () => setImage(null) : undefined}
      />
    </Wrapper>
  );
};

export default AddService;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  scrollContent: {
    paddingBottom: screenWidth * 0.1,
  },
  container: {
    width: '92%',
    alignSelf: 'center',
  },
  uploadBox: {
    height: screenWidth * 0.5,
    borderWidth: 1,
    borderColor: Colors.Black_80,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  uploadBoxError: {
    borderColor: Colors.Primary,
  },
  changeBadge: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: screenWidth * 0.02,
    alignItems: 'center',
  },
  changeBadgeText: {
    fontFamily: Regular,
    fontSize: fontSize.h12,
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  uploadText: {
    fontFamily: Regular,
    fontSize: fontSize.h14,
    color: Colors.Black_60,
    marginTop: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: screenWidth * 0.05,
  },
  statusText: {
    fontFamily: SemiBold,
    fontSize: fontSize.h18,
  },
  dropdownContainer: {
    marginTop: screenWidth * 0.055,
  },
  priceRow: {
    flexDirection: 'row',
    gap: screenWidth * 0.03,
  },
  priceInput: {
    flex: 1,
  },
  optionalText: {
    fontFamily: Regular,
    fontSize: fontSize.h14,
    color: Colors.Black_30,
    marginTop: screenWidth * 0.05,
  },
  slotInput: {
    flex: 1,
    marginTop: screenWidth * 0.03,
  },
  submitButton: {
    height: screenWidth * 0.13,
    backgroundColor: Colors.Primary,
    borderRadius: 6,
    marginTop: screenWidth * 0.09,
  },
  submitButtonText: {
    fontSize: fontSize.h16,
    fontFamily: SemiBold,
  },
});
