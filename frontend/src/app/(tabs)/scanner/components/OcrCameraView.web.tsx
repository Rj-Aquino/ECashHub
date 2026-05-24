import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Cpu } from 'lucide-react-native';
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
  onTextRecognized: (text: string) => void;
  triggerSimulatedScan: (type: 'success' | 'mismatch' | 'invalid') => void;
}

export default function OcrCameraView({
  isActive,
  onTextRecognized,
  triggerSimulatedScan,
}: OcrCameraViewProps) {
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Simulate initial load to feel premium
    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // 1. Loading screen
  if (isInitializing) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
        <Text style={styles.infoText}>BOOTING DIGITAL LENS...</Text>
      </View>
    );
  }

  // 2. Simulated Viewport for Web Environments
  return (
    <View style={styles.simulatorContainer}>
      <View style={styles.gridOverlay}>
        <Cpu size={32} color={AccentColors.default} style={styles.simulatorIcon} />
        <Text style={styles.simulatorTitle}>CAMERA HARDWARE SIMULATOR</Text>
        <Text style={styles.simulatorSub}>
          Hardware cameras are unavailable in web environments. Use the quick controls below to simulate a digital scan.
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
