import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import TextRecognition, { TextRecognitionScript } from '@react-native-ml-kit/text-recognition';
import { Camera as CameraIcon, ShieldAlert, Cpu } from 'lucide-react-native';
import {
  TextColors,
  AccentColors,
  FontSize,
  Space,
  Radius,
  FontWeight,
} from '@/constants/tokens';

interface OcrCameraViewProps {
  isActive: boolean;
  scanningAllowed: boolean;
  onTextRecognized: (text: string) => void;
  triggerSimulatedScan?: (type: 'success' | 'mismatch' | 'invalid') => void;
  onResetScan?: (resetFn: () => void) => void;
}

export default function OcrCameraView({
  isActive,
  scanningAllowed,
  onTextRecognized,
  triggerSimulatedScan,
  onResetScan,
}: OcrCameraViewProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const hasPermission = permission?.granted ?? false;
  const cameraRef = useRef<any>(null);
  const [deviceIsSimulated, setDeviceIsSimulated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [scanEnabled, setScanEnabled] = useState(true);
  const [frozenFrameUri, setFrozenFrameUri] = useState<string | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);

  useEffect(() => {
    const isSimulator = Platform.OS === 'web';
    setDeviceIsSimulated(isSimulator);
    const timer = setTimeout(() => setIsInitializing(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Only reset scan state when isActive changes — do NOT reset isCameraReady
  // so the camera doesn't need to reinitialize every time matchStatus changes
  useEffect(() => {
    if (!isActive) {
      setFrozenFrameUri(null);
      setScanEnabled(true);
      setOcrError(null);
    }
  }, [isActive]);

  // Expose a reset function to the parent so "Scan New Receipt" can re-enable scanning
  const resetScan = useCallback(() => {
    setFrozenFrameUri(null);
    setScanEnabled(true);
    setOcrError(null);
  }, []);

  useEffect(() => {
    if (onResetScan) {
      onResetScan(resetScan);
    }
  }, [onResetScan, resetScan]);

  const performOcrScan = useCallback(async () => {
    console.log('[OcrCameraView] Scan triggered, hasRef:', !!cameraRef.current, 'isActive:', isActive, 'isCameraReady:', isCameraReady);
    if (isProcessing || !cameraRef.current || !isActive || !isCameraReady || !scanEnabled || !scanningAllowed) {
      console.warn('[OcrCameraView] Camera not ready for scan');
      return;
    }

    if (typeof cameraRef.current.takePictureAsync !== 'function') {
      console.warn('[OcrCameraView] takePictureAsync not available on ref');
      return;
    }

    setIsProcessing(true);
    setScanEnabled(false);
    setOcrError(null);

    try {
      // Add a tiny delay (150ms) to allow the hardware buffer to catch up 
      // and autofocus to settle after the user taps the screen.
      await new Promise(resolve => setTimeout(resolve, 150));

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.6,
        // Removed skipProcessing: true so we get the fresh, processed frame 
        // instead of a potentially stale frame from the viewfinder buffer.
      });

      if (photo?.uri) {
        setFrozenFrameUri(photo.uri);
      }

      console.log('[OcrCameraView] picture uri:', photo?.uri);

      if (!photo?.uri) {
        console.warn('[OcrCameraView] No uri from takePictureAsync');
        setOcrError('Failed to capture image. Tap SCAN to try again.');
        setFrozenFrameUri(null);
        setScanEnabled(true);
        return;
      }

      const result = await TextRecognition.recognize(
        photo.uri,
        TextRecognitionScript.LATIN
      );

      const recognizedText = result?.text?.trim();
      console.log('[OcrCameraView] OCR text:', recognizedText);

      if (!recognizedText || recognizedText.length === 0) {
        // No text found — unfreeze and let user try again
        setOcrError('No text detected. Aim at the receipt and tap SCAN again.');
        setFrozenFrameUri(null);
        setScanEnabled(true);
        return;
      }

      onTextRecognized(recognizedText);
    } catch (err) {
      console.error('[OcrCameraView] OCR error', err);
      setOcrError('Scan failed. Tap SCAN to try again.');
      setFrozenFrameUri(null);
      setScanEnabled(true);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setFrozenFrameUri(null), 300);
    }
  }, [isActive, isProcessing, onTextRecognized, isCameraReady, scanEnabled, scanningAllowed]);

  const handleRequestPermission = async () => {
    await requestPermission();
  };

  // 1. Loading screen
  if (isInitializing) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
        <Text style={styles.infoText}>BOOTING DIGITAL LENS...</Text>
      </View>
    );
  }

  // 2. Permission denied screen
  if (!hasPermission) {
    return (
      <View style={styles.permissionContainer}>
        <ShieldAlert size={48} color="#EF4444" />
        <Text style={styles.permissionTitle}>CAMERA PERMISSION REQUIRED</Text>
        <Text style={styles.permissionSub}>
          ECashHub requires access to your camera to scan transaction receipts and match them with records in real-time.
        </Text>
        <Pressable style={styles.permissionBtn} onPress={handleRequestPermission}>
          <CameraIcon size={16} color="#FFFFFF" />
          <Text style={styles.permissionBtnText}>GRANT CAMERA ACCESS</Text>
        </Pressable>
      </View>
    );
  }

  // 3. Simulator / emulator fallback
  if (deviceIsSimulated) {
    return (
      <View style={styles.simulatorContainer}>
        <View style={styles.gridOverlay}>
          <Cpu size={32} color={AccentColors.default} style={styles.simulatorIcon} />
          <Text style={styles.simulatorTitle}>CAMERA HARDWARE SIMULATOR</Text>
          <Text style={styles.simulatorSub}>
            Hardware cameras are unavailable in simulators. Use the quick controls below to simulate a digital scan.
          </Text>
          <View style={styles.btnRow}>
            {triggerSimulatedScan && (
              <>
                <Pressable
                  style={[styles.simBtn, { borderColor: '#10B981' }]}
                  onPress={() => triggerSimulatedScan('success')}
                >
                  <Text style={[styles.simBtnText, { color: '#10B981' }]}>SIMULATE MATCH</Text>
                </Pressable>
                <Pressable
                  style={[styles.simBtn, { borderColor: '#EF4444' }]}
                  onPress={() => triggerSimulatedScan('mismatch')}
                >
                  <Text style={[styles.simBtnText, { color: '#EF4444' }]}>SIMULATE MISMATCH</Text>
                </Pressable>
                <Pressable
                  style={[styles.simBtn, { borderColor: TextColors.secondary }]}
                  onPress={() => triggerSimulatedScan('invalid')}
                >
                  <Text style={[styles.simBtnText, { color: TextColors.secondary }]}>INVALID RECEIPT</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    );
  }

  // 4. Real device camera
  const scanBtnDisabled = !isCameraReady || isProcessing || !scanEnabled || !scanningAllowed;

  return (
    <View style={StyleSheet.absoluteFill}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        onCameraReady={() => setIsCameraReady(true)}
      />

      {/* Frozen frame — masks the hardware preview flash during capture */}
      {frozenFrameUri && (
        <Image
          source={{ uri: frozenFrameUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}

      {/* Camera initialising overlay */}
      {!isCameraReady && (
        <View style={styles.cameraLoadingOverlay}>
          <ActivityIndicator size="small" color={AccentColors.default} />
          <Text style={styles.cameraLoadingText}>INITIALISING CAMERA...</Text>
        </View>
      )}

      {/* OCR error toast */}
      {ocrError && (
        <View style={styles.errorToast}>
          <Text style={styles.errorToastText}>{ocrError}</Text>
        </View>
      )}

      {/* Scan button */}
      <View style={styles.controlsRow}>
        <Pressable
          style={[styles.scanBtn, scanBtnDisabled && styles.scanBtnDisabled]}
          onPress={performOcrScan}
          disabled={scanBtnDisabled}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : !isCameraReady ? (
            <Text style={styles.scanBtnText}>LOADING...</Text>
          ) : !scanEnabled ? (
            <Text style={styles.scanBtnText}>SCANNED</Text>
          ) : (
            <Text style={styles.scanBtnText}>SCAN</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Space.md,
  },
  infoText: {
    color: AccentColors.default,
    fontSize: FontSize.subtext,
    fontFamily: 'Bungee',
    letterSpacing: 1,
  },
  permissionContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Space.xl,
    gap: Space.md,
  },
  permissionTitle: {
    fontSize: FontSize.label,
    fontFamily: 'Bungee',
    color: '#EF4444',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  permissionSub: {
    fontSize: FontSize.body,
    color: TextColors.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Space.md,
  },
  permissionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    backgroundColor: '#1E6FD9',
    paddingHorizontal: Space.lg,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    elevation: 4,
  },
  permissionBtnText: {
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
    fontSize: FontSize.body,
  },
  simulatorContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#090D16',
    borderWidth: 1.5,
    borderColor: '#1E293B',
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  gridOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Space.lg,
    backgroundColor: 'rgba(30, 41, 59, 0.1)',
  },
  simulatorIcon: {
    marginBottom: Space.sm,
  },
  simulatorTitle: {
    fontSize: FontSize.label - 1,
    fontFamily: 'Bungee',
    color: AccentColors.default,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: Space.xs,
  },
  simulatorSub: {
    fontSize: FontSize.subtext,
    color: TextColors.secondary,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: Space.lg,
  },
  btnRow: {
    flexDirection: 'column',
    width: '100%',
    gap: Space.sm,
  },
  simBtn: {
    borderWidth: 1.5,
    backgroundColor: 'transparent',
    paddingVertical: Space.xs + 2,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  simBtnText: {
    fontSize: FontSize.subtext,
    fontFamily: 'Bungee',
    letterSpacing: 0.5,
  },
  cameraLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 13, 22, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Space.sm,
  },
  cameraLoadingText: {
    color: AccentColors.default,
    fontSize: FontSize.subtext,
    fontFamily: 'Bungee',
    letterSpacing: 1,
  },
  errorToast: {
    position: 'absolute',
    top: 20,
    left: Space.md,
    right: Space.md,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    borderRadius: Radius.md,
    paddingVertical: Space.sm,
    paddingHorizontal: Space.md,
    alignItems: 'center',
  },
  errorToastText: {
    color: '#FFFFFF',
    fontSize: FontSize.subtext,
    fontFamily: 'Bungee',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  controlsRow: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Space.md,
  },
  scanBtn: {
    backgroundColor: AccentColors.default,
    paddingVertical: Space.xs,
    paddingHorizontal: Space.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  scanBtnDisabled: {
    opacity: 0.4,
  },
  scanBtnText: {
    color: '#FFFFFF',
    fontSize: FontSize.body,
    fontFamily: 'Bungee',
  },
});