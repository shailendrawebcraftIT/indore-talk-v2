import {
  Alert,
  NativeModules,
  PermissionsAndroid,
  Platform,
  TurboModuleRegistry,
} from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  Asset,
  CameraOptions,
  ImageLibraryOptions,
} from 'react-native-image-picker';
import Toast from 'react-native-toast-message';

// Uploads stay small enough for the API without losing quality on the card.
const PICKER_OPTIONS: CameraOptions & ImageLibraryOptions = {
  mediaType: 'photo',
  quality: 0.8,
  maxWidth: 1080,
  maxHeight: 1080,
  includeBase64: false,
  saveToPhotos: false,
};

const showToast = (msg: string) =>
  Toast.show({ type: 'normalToast', props: { msg } });

/**
 * The picker is a native module, so it only exists in a build made after it was
 * installed. Without this check a stale build fails with a confusing null error.
 */
const isPickerLinked = () => {
  try {
    return !!(
      TurboModuleRegistry?.get?.('ImagePicker') || NativeModules?.ImagePicker
    );
  } catch {
    return false;
  }
};

// CAMERA is declared in the manifest, so Android needs the runtime grant too.
const requestCameraPermission = async () => {
  if (Platform.OS !== 'android') {
    return true;
  }
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Permission',
        message: 'IndoreTalk needs camera access to click a picture.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
};

/**
 * Opens the camera or the gallery and returns the picked image.
 * Returns null when the user cancels or anything goes wrong.
 */
export const pickImage = async (
  source: 'camera' | 'gallery',
): Promise<Asset | null> => {
  try {
    if (!isPickerLinked()) {
      Alert.alert(
        'Rebuild Required',
        'The image picker was added to the app but this build does not have it yet. Please rebuild the app (npx react-native run-android / run-ios) and try again.',
      );
      return null;
    }

    if (source === 'camera') {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        showToast('Camera permission is required to click a picture.');
        return null;
      }
    }

    const response =
      source === 'camera'
        ? await launchCamera(PICKER_OPTIONS)
        : await launchImageLibrary(PICKER_OPTIONS);

    if (__DEV__) {
      /* console.log('imagePicker response', JSON.stringify(response)); */
    }

    if (response?.didCancel) {
      return null;
    }
    if (response?.errorCode) {
      showToast(response?.errorMessage || 'Unable to open the picker.');
      return null;
    }

    const asset = response?.assets?.[0];
    if (!asset?.uri) {
      showToast('No image selected. Please try again.');
      return null;
    }
    return asset;
  } catch (error: any) {
    showToast(error?.message || 'Something went wrong while picking the image.');
    return null;
  }
};

// Ready to append on a multipart request when the upload API is wired.
export const toImageFormData = (asset: Asset) => ({
  uri: asset?.uri,
  type: asset?.type || 'image/jpeg',
  name: asset?.fileName || `product_${Date.now()}.jpg`,
});
