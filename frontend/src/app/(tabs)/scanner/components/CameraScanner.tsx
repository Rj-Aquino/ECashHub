import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import TextRecognition, { TextRecognitionScript } from '@react-native-ml-kit/text-recognition';
import { Camera as CameraIcon, ShieldAlert } from 'lucide-react-native';
import {
  BgColors,
  TextColors,
  AccentColors,
  FontSize,
  Space,
  Radius,
  FontWeight,
} from '@/constants/tokens';

interface CameraScannerProps {
  isActive: boolean;
  onTextRecognized: (text: string) => void;
}

export default function CameraScanner({
  isActive,
  onTextRecognized,
}: CameraScannerProps) {
  // SDK 54 — use the hook instead of static requestCameraPermissionsAsync()
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Simulator detection removed; always use real camera UI

  const performScan = useCallback(async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      if (!cameraRef.current) {
        Alert.alert('Camera not ready', 'Please wait for the camera to initialize.');
        return;
      }
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.6,
        base64: false,
        skipProcessing: true,
      });
      if (!photo?.uri) {
        Alert.alert('Capture failed', 'Could not capture an image. Please try again.');
        return;
      }
      const result = await TextRecognition.recognize(photo.uri, TextRecognitionScript.LATIN);
      const recognized = result?.text?.trim();
      console.log('[CameraScanner] OCR result:', recognized);
      if (recognized?.length) {
        onTextRecognized(recognized);
      } else {
        Alert.alert(
          'No Text Detected',
          'Could not read any text from the image. Make sure the receipt is flat, well-lit, and fits inside the frame.'
        );
      }
    } catch (err) {
      console.warn('[CameraScanner] Scan error:', err);
      Alert.alert('Scan Error', 'Something went wrong while scanning. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, onTextRecognized]);

  // --- Permission not yet determined ---
  if (!permission) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
        <Text style={styles.infoText}>INITIALIZING CAMERA…</Text>
      </View>
    );
  }

  // --- Permission denied ---
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <ShieldAlert size={48} color="#EF4444" />
        <Text style={styles.permissionTitle}>CAMERA PERMISSION REQUIRED</Text>
        <Text style={styles.permissionSub}>
          ECashHub needs camera access to scan GCash receipts in real time.
        </Text>
        <Pressable style={styles.permissionBtn} onPress={requestPermission}>
          <CameraIcon size={16} color="#FFFFFF" />
          <Text style={styles.permissionBtnText}>GRANT CAMERA ACCESS</Text>
        </Pressable>
      </View>
    );
  }

  // --- Real device camera ---
  return (
    <View style={styles.cameraWrapper}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        active={isActive}
      />

      {/* Targeting overlay */}
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.maskDark} />
        <View style={styles.scanTargetArea}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>
        <View style={styles.maskDark} />
      </View>

      {/* Scan button */}
      <Pressable style={styles.scanBtn} onPress={performScan} disabled={isProcessing}>
        {isProcessing ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <CameraIcon size={16} color="#FFFFFF" />
            <Text style={styles.scanBtnText}>SCAN</Text>
          </>
        )}
      </Pressable>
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
  cameraWrapper: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  maskDark: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  scanTargetArea: {
    width: '85%',
    height: 200,
    alignSelf: 'center',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: AccentColors.default,
  },
  topLeft: { top: 0, left: 0, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 4 },
  topRight: { top: 0, right: 0, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 4 },
  bottomLeft: { bottom: 0, left: 0, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 4 },
  bottomRight: { bottom: 0, right: 0, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 4 },
  scanBtn: {
    position: 'absolute',
    bottom: Space.lg,
    alignSelf: 'center',
    backgroundColor: '#1E6FD9',
    paddingHorizontal: Space.xl,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.xs,
    elevation: 4,
  },
  scanBtnText: {
    color: '#FFFFFF',
    fontWeight: FontWeight.bold,
    fontSize: FontSize.body,
  },
});