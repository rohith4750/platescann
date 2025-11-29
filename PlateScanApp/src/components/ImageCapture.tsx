/**
 * Image Capture Component
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
  Alert,
} from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
  Asset,
} from 'react-native-image-picker';
import {AppStatus} from '../types';

interface ImageCaptureProps {
  imageUri: string | null;
  status: AppStatus;
  onImageSelected: (base64: string, uri: string) => void;
  onClear: () => void;
}

const ImageCapture: React.FC<ImageCaptureProps> = ({
  imageUri,
  status,
  onImageSelected,
  onClear,
}) => {
  const handleImageResult = (response: ImagePickerResponse) => {
    if (response.didCancel) {
      return;
    }

    if (response.errorCode) {
      console.error('ImagePicker Error:', response.errorMessage);
      Alert.alert('Error', response.errorMessage || 'Failed to pick image');
      return;
    }

    const asset: Asset | undefined = response.assets?.[0];
    if (asset?.base64 && asset?.uri) {
      onImageSelected(asset.base64, asset.uri);
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'PlateScanner needs access to your camera to take photos of license plates.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Camera permission error:', err);
      return false;
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    
    if (!hasPermission) {
      Alert.alert(
        'Permission Denied',
        'Camera permission is required to take photos. Please enable it in Settings.',
      );
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: true,
        maxWidth: 1920,
        maxHeight: 1080,
      },
      handleImageResult,
    );
  };

  const pickFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: true,
        maxWidth: 1920,
        maxHeight: 1080,
      },
      handleImageResult,
    );
  };

  const isProcessing = status === 'processing';

  return (
    <View style={styles.container}>
      {/* Image Preview */}
      <View style={styles.previewContainer}>
        {imageUri ? (
          <View style={styles.imageWrapper}>
            <Image
              source={{uri: imageUri}}
              style={styles.previewImage}
              resizeMode="contain"
            />
            {isProcessing && (
              <View style={styles.processingOverlay}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.processingText}>Analyzing...</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>📷</Text>
            <Text style={styles.placeholderTitle}>No Image Selected</Text>
            <Text style={styles.placeholderSubtitle}>
              Take a photo or pick from gallery
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cameraButton]}
          onPress={takePhoto}
          disabled={isProcessing}>
          <Text style={styles.buttonIcon}>📸</Text>
          <Text style={styles.buttonText}>Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.galleryButton]}
          onPress={pickFromGallery}
          disabled={isProcessing}>
          <Text style={styles.buttonIcon}>🖼️</Text>
          <Text style={styles.buttonText}>Gallery</Text>
        </TouchableOpacity>

        {imageUri && (
          <TouchableOpacity
            style={[styles.button, styles.clearButton]}
            onPress={onClear}
            disabled={isProcessing}>
            <Text style={styles.buttonIcon}>✕</Text>
            <Text style={styles.buttonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  previewContainer: {
    height: 280,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  imageWrapper: {
    flex: 1,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 12,
    opacity: 0.6,
  },
  placeholderTitle: {
    fontSize: 18,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 4,
  },
  placeholderSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  cameraButton: {
    backgroundColor: '#3B82F6',
  },
  galleryButton: {
    backgroundColor: '#6366F1',
  },
  clearButton: {
    backgroundColor: '#EF4444',
    flex: 0.6,
  },
  buttonIcon: {
    fontSize: 18,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ImageCapture;
