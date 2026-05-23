import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ActivityIndicator } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import TextRecognition, { TextRecognitionScript } from '@react-native-ml-kit/text-recognition';
import { Camera as CameraIcon, AlertTriangle, ShieldAlert, Cpu } from 'lucide-react-native';
import {
  BgColors,
  TextColors,
  AccentColors,
  FontSize,
  Space,
  Radius,
  FontWeight,
} from '@/constants/tokens';

interface OcrCameraViewProps {
  isActive: boolean;
  onTextRecognized: (text: string) => void;
  triggerSimulatedScan: (type: 'success' | 'mismatch' | 'invalid') => void;
}

const SCAN_INTERVAL_MS = 1500; // Take a snapshot every 1.5s for OCR

export default function OcrCameraView({
  isActive,
  onTextRecognized,
  triggerSimulatedScan,
}: OcrCameraViewProps) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const cameraRef = useRef<any>(null);
  const [deviceIsSimulated, setDeviceIsSimulated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    // Check if we are running in simulator/emulator
    const isSimulator = Platform.OS === 'web' || !device;
    setDeviceIsSimulated(isSimulator);

    // Simulate initial load to feel premium
    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [device]);

  // Periodic snapshot-based OCR using ML Kit
  const performOcrScan = useCallback(async () => {
    if (isProcessingRef.current || !cameraRef.current || !isActive) return;

    isProcessingRef.current = true;
    try {
      // Take a photo snapshot from the camera
      const photo = await cameraRef.current.takePhoto({
        qualityPrioritization: 'speed',
        enableShutterSound: false,
      });

      // Process the photo with ML Kit text recognition
      const result = await TextRecognition.recognize(
        `file://${photo.path}`,
        TextRecognitionScript.LATIN
      );

      if (result && result.text && result.text.trim().length > 0) {
        onTextRecognized(result.text.trim());
      }
    } catch (err) {
      // Quiet fail — camera may not be ready yet or photo failed
    } finally {
      isProcessingRef.current = false;
    }
  }, [isActive, onTextRecognized]);

  // Set up periodic scanning interval
  useEffect(() => {
    if (!isActive || deviceIsSimulated || !device) return;

    const interval = setInterval(performOcrScan, SCAN_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isActive, deviceIsSimulated, device, performOcrScan]);

  // Request permissions natively on button tap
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

  // 2. Permission Denied screen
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

  // 3. Fallback Viewport for Simulators / Emulators (prevents crashes, adds simulated controls)
  if (deviceIsSimulated || !device) {
    return (
      <View style={styles.simulatorContainer}>
        <View style={styles.gridOverlay}>
          <Cpu size={32} color={AccentColors.default} style={styles.simulatorIcon} />
          <Text style={styles.simulatorTitle}>CAMERA HARDWARE SIMULATOR</Text>
          <Text style={styles.simulatorSub}>
            Hardware cameras are unavailable in simulators. Use the quick controls below to simulate a digital scan.
          </Text>

          {/* Quick simulation controls */}
          <View style={styles.btnRow}>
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
          </View>
        </View>
      </View>
    );
  }

  // 4. Real-time vision-camera screen (rendered on physical device)
  // Uses periodic photo capture + ML Kit for OCR instead of frame processors
  return (
    <Camera
      ref={cameraRef}
      style={StyleSheet.absoluteFill}
      device={device}
      isActive={isActive}
      enableNativeZoomGesture
    />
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
});
