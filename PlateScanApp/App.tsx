/**
 * PlateScanApp - License Plate Detection App
 * Uses YOLOv12 + Tesseract OCR backend for plate detection
 */

import React, {useState, useEffect, useCallback} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  ScrollView,
  View,
  Text,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';

import {Header, ImageCapture, PlateResult} from './src/components';
import {plateApi} from './src/services/api';
import {DetectionResponse, PlateDetection, AppStatus} from './src/types';

const App: React.FC = () => {
  // State
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState<AppStatus>('idle');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [detectionResult, setDetectionResult] =
    useState<DetectionResponse | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Check server connection on mount
  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      await plateApi.healthCheck();
      setIsConnected(true);
    } catch (error) {
      setIsConnected(false);
      console.log('Server not reachable:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await checkConnection();
    setRefreshing(false);
  }, []);

  // Handle image selection and detection
  const handleImageSelected = async (base64: string, uri: string) => {
    setImageUri(uri);
    setStatus('processing');
    setDetectionResult(null);

    if (!isConnected) {
      Alert.alert(
        'Server Offline',
        'Please ensure the backend server is running and try again.',
        [{text: 'OK', onPress: () => setStatus('error')}],
      );
      return;
    }

    try {
      const result = await plateApi.detectPlates(base64);
      setDetectionResult(result);
      setStatus(result.success ? 'success' : 'error');
    } catch (error) {
      console.error('Detection failed:', error);
      setStatus('error');
      Alert.alert('Detection Failed', 'Could not process the image. Please try again.');
    }
  };

  const handleClear = () => {
    setImageUri(null);
    setDetectionResult(null);
    setStatus('idle');
  };

  // Render detection results
  const renderResults = () => {
    if (!detectionResult) return null;

    const {plates, processing_time_ms, message} = detectionResult;

    return (
      <View style={styles.resultsSection}>
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{plates.length}</Text>
            <Text style={styles.statLabel}>Plates Found</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{processing_time_ms}ms</Text>
            <Text style={styles.statLabel}>Processing Time</Text>
          </View>
        </View>

        {/* Message */}
        {message && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        {/* Plates List */}
        {plates.length > 0 && (
          <View style={styles.platesContainer}>
            <Text style={styles.sectionTitle}>Detected Plates</Text>
            {plates.map((plate: PlateDetection, index: number) => (
              <PlateResult key={index} plate={plate} index={index} />
            ))}
          </View>
        )}

        {/* No Plates Message */}
        {plates.length === 0 && status === 'success' && (
          <View style={styles.noPlatesContainer}>
            <Text style={styles.noPlatesIcon}>🔍</Text>
            <Text style={styles.noPlatesText}>
              No license plates detected in this image
            </Text>
            <Text style={styles.noPlatesHint}>
              Try a clearer image with visible plates
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <Header isConnected={isConnected} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3B82F6']}
            tintColor="#3B82F6"
            progressBackgroundColor="#1E293B"
          />
        }>
        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>How it works</Text>
          <View style={styles.instructionStep}>
            <Text style={styles.stepNumber}>1</Text>
            <Text style={styles.stepText}>
              Take a photo or select from gallery
            </Text>
          </View>
          <View style={styles.instructionStep}>
            <Text style={styles.stepNumber}>2</Text>
            <Text style={styles.stepText}>
              AI detects license plates automatically
            </Text>
          </View>
          <View style={styles.instructionStep}>
            <Text style={styles.stepNumber}>3</Text>
            <Text style={styles.stepText}>
              OCR extracts plate text with confidence
            </Text>
          </View>
        </View>

        {/* Image Capture */}
        <ImageCapture
          imageUri={imageUri}
          status={status}
          onImageSelected={handleImageSelected}
          onClear={handleClear}
        />

        {/* Results */}
        {renderResults()}

        {/* Footer spacing */}
        <View style={styles.footerSpace} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  instructionsCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E2E8F0',
    marginBottom: 12,
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
    marginRight: 12,
  },
  stepText: {
    fontSize: 14,
    color: '#94A3B8',
    flex: 1,
  },
  resultsSection: {
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#3B82F6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  messageContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  messageText: {
    fontSize: 14,
    color: '#CBD5E1',
  },
  platesContainer: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E2E8F0',
    marginBottom: 12,
  },
  noPlatesContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  noPlatesIcon: {
    fontSize: 48,
    marginBottom: 12,
    opacity: 0.7,
  },
  noPlatesText: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  noPlatesHint: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  footerSpace: {
    height: 40,
  },
});

export default App;

