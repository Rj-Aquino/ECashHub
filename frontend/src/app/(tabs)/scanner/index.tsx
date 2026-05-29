import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { RefreshCw, CheckCircle, Upload } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import TextRecognition, { TextRecognitionScript } from '@react-native-ml-kit/text-recognition';
import { useFocusEffect } from 'expo-router';
import { useOcrProcessor } from './hooks/useOcrProcessor';
import OcrCameraView from './components/OcrCameraView';
import ScannerStatusPill from './components/ScannerStatusPill';
import ScannerDataSection from './components/ScannerDataSection';
import AppBaseLayout from '@/components/layout/AppBaseLayout';
import {
  BgColors,
  TextColors,
  AccentColors,
  BorderColors,
  FontSize,
  Space,
  Radius,
  FontWeight,
} from '@/constants/tokens';

export default function ScannerScreen() {
  const {
    extractedRef,
    extractedAmount,
    matchedTransaction,
    matchStatus,
    errorMessage,
    processOcrText,
    resetScanner,
    triggerSimulatedScan,
    refetchTransactions,
  } = useOcrProcessor();

  useFocusEffect(
    useCallback(() => {
      refetchTransactions();
    }, [refetchTransactions])
  );

  const [cameraActive, setCameraActive] = useState(true);
  const [isPickingImage, setIsPickingImage] = useState(false);

  // Ref to the OcrCameraView reset function — called when "SCAN NEW RECEIPT" is tapped
  const resetCameraScanRef = useRef<() => void>(undefined);

  const handleReset = () => {
    resetScanner();
    // Re-enable scanning in the camera view
    resetCameraScanRef.current?.();
  };

  const pickImageAndProcess = async () => {
    if (isPickingImage) return;
    setIsPickingImage(true);
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Permission to access your gallery is required to scan receipt images.");
        setIsPickingImage(false);
        return;
      }

      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (pickerResult.canceled || !pickerResult.assets?.[0]?.uri) {
        setIsPickingImage(false);
        return;
      }

      const imageUri = pickerResult.assets[0].uri;

      try {
        const result = await TextRecognition.recognize(
          imageUri,
          TextRecognitionScript.LATIN
        );
        if (result && result.text && result.text.trim().length > 0) {
          processOcrText(result.text.trim());
        } else {
          Alert.alert("No Text Detected", "We couldn't find any readable text in the selected image. Please try a clearer receipt.");
        }
      } catch (ocrError) {
        console.error("Gallery OCR failed natively:", ocrError);
        Alert.alert(
          "Analysis Error",
          "We could not process the receipt image natively. Please make sure the receipt is clear and try again."
        );
      }
    } catch (err) {
      console.error("Failed to pick image:", err);
      Alert.alert("Error", "Failed to select or process the image.");
    } finally {
      setIsPickingImage(false);
    }
  };

  // Laser scanner animation
  const laserPosition = useSharedValue(0);

  useEffect(() => {
    laserPosition.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 2500, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, []);

  const animatedLaserStyle = useAnimatedStyle(() => {
    const top = interpolate(laserPosition.value, [0, 1], [6, 194]);
    return { top };
  });

  return (
    <AppBaseLayout
      title="Receipt Scanner"
      scrollable={true}
      contentStyle={styles.contentContainer}
    >
      <View style={styles.introContainer}>
        <Text style={styles.subTitle}>VERIFY TRANSACTION RECORD</Text>
        <Text style={styles.description}>
          Hold the payment confirmation receipt within the camera lens to scan the Reference Number and verify against SMS records.
        </Text>
      </View>

      {/* Viewfinder Camera section */}
      <View style={styles.viewfinderWrapper}>
        <View style={styles.viewfinder}>
          <OcrCameraView
            isActive={cameraActive}
            scanningAllowed={matchStatus === 'WAITING'}
            onTextRecognized={processOcrText}
            triggerSimulatedScan={triggerSimulatedScan}
            onResetScan={(fn) => { resetCameraScanRef.current = fn; }}
          />
          {/* Laser overlay – only when waiting */}
          {matchStatus === 'WAITING' && (
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <View style={styles.maskDark} />
              <View style={styles.scanTargetArea}>
                <Animated.View style={[styles.laserLine, animatedLaserStyle]} />
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
              <View style={styles.maskDark} />
            </View>
          )}
          {/* Match overlay */}
          {matchStatus === 'MATCH' && (
            <View style={styles.verificationOverlay}>
              <CheckCircle size={44} color="#10B981" />
              <Text style={styles.overlayTitle}>SECURED MATCH</Text>
              <Text style={styles.overlayText}>Reference Number and Amount are fully verified against our database.</Text>
            </View>
          )}
        </View>
      </View>

      {/* Choose from Gallery Button */}
      {matchStatus === 'WAITING' && (
        <View style={styles.galleryButtonContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.galleryBtn,
              pressed && styles.galleryBtnPressed,
              isPickingImage && styles.galleryBtnDisabled
            ]}
            onPress={pickImageAndProcess}
            disabled={isPickingImage}
          >
            {isPickingImage ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Upload size={16} color="#FFFFFF" />
            )}
            <Text style={styles.galleryBtnText}>
              {isPickingImage ? "PROCESSING..." : "CHOOSE FROM GALLERY"}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Dynamic Status Badging */}
      <ScannerStatusPill status={matchStatus} />

      {/* Side-by-Side Verification Cards */}
      <ScannerDataSection
        extractedRef={extractedRef}
        extractedAmount={extractedAmount}
        matchedTransaction={matchedTransaction}
        status={matchStatus}
        errorMessage={errorMessage}
      />

      {/* Action buttons — shown after a scan result */}
      {matchStatus !== 'WAITING' && (
        <View style={styles.actionContainer}>
          <Pressable style={styles.resetBtn} onPress={handleReset}>
            <RefreshCw size={16} color="#FFFFFF" />
            <Text style={styles.resetBtnText}>SCAN NEW RECEIPT</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.footerSpacing} />
    </AppBaseLayout>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingBottom: Space['4xl'],
  },
  introContainer: {
    marginHorizontal: Space.md,
    marginTop: Space.xs,
    marginBottom: Space.md,
    gap: Space.xs,
  },
  subTitle: {
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    color: AccentColors.default,
    letterSpacing: 1.5,
    fontFamily: 'Bungee',
  },
  description: {
    fontSize: FontSize.body,
    color: TextColors.secondary,
    lineHeight: 18,
  },
  viewfinderWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Space.xs,
    paddingHorizontal: Space.md,
  },
  viewfinder: {
    width: '100%',
    height: 250,
    backgroundColor: '#000000',
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E293B',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  scanTargetArea: {
    width: '85%',
    height: 200,
    alignSelf: 'center',
    marginVertical: 25,
    position: 'relative',
    borderRadius: Radius.sm,
  },
  maskDark: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  laserLine: {
    position: 'absolute',
    left: '2%',
    width: '96%',
    height: 3,
    backgroundColor: AccentColors.default,
    shadowColor: AccentColors.default,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 5,
  },
  corner: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderColor: AccentColors.default,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderTopLeftRadius: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderRightWidth: 3,
    borderTopWidth: 3,
    borderTopRightRadius: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
    borderBottomLeftRadius: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderBottomRightRadius: 4,
  },
  verificationOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Space.lg,
    gap: Space.sm,
  },
  overlayTitle: {
    fontFamily: 'Bungee',
    fontSize: FontSize.label,
    color: '#10B981',
    letterSpacing: 1,
  },
  overlayText: {
    fontSize: FontSize.subtext,
    color: TextColors.secondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: Space.md,
  },
  actionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Space.lg,
    gap: Space.sm,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E6FD9',
    paddingHorizontal: Space.xl,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    gap: Space.xs,
    elevation: 4,
    shadowColor: '#1E6FD9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  resetBtnText: {
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
    fontSize: FontSize.body,
    letterSpacing: 0.5,
  },
  galleryButtonContainer: {
    alignItems: 'center',
    marginVertical: Space.sm,
    paddingHorizontal: Space.md,
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: Space.xl,
    paddingVertical: Space.sm + 2,
    borderRadius: Radius.full,
    gap: Space.xs,
    width: '100%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  galleryBtnPressed: {
    opacity: 0.8,
    backgroundColor: '#0F172A',
  },
  galleryBtnDisabled: {
    opacity: 0.6,
  },
  galleryBtnText: {
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
    fontSize: FontSize.body,
    letterSpacing: 0.5,
  },
  footerSpacing: {
    height: Space['3xl'],
  },
});