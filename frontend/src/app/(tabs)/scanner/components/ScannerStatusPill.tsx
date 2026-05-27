import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { CheckCircle2, AlertTriangle, ScanLine, FileX } from 'lucide-react-native';
import { MatchStatus } from '../hooks/useOcrProcessor';
import {
  Radius,
  FontSize,
  Space,
  FontWeight,
} from '@/constants/tokens';

interface ScannerStatusPillProps {
  status: MatchStatus;
}

export default function ScannerStatusPill({ status }: ScannerStatusPillProps) {
  const pulse = useSharedValue(0.6);

  useEffect(() => {
    // Dynamic pulse speed depending on match status
    const duration =
      status === 'WAITING' ? 1200
      : status === 'MISMATCH' ? 600
      : status === 'INVALID' ? 600
      : 2000;
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.0, { duration }),
        withTiming(0.6, { duration })
      ),
      -1, // Infinite
      true
    );
  }, [status]);

  const animatedOutlineStyle = useAnimatedStyle(() => {
    const scale = interpolate(pulse.value, [0.6, 1.0], [1.0, 1.15]);
    const opacity = interpolate(pulse.value, [0.6, 1.0], [0.6, 0.1]);
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  const getStatusConfig = () => {
    switch (status) {
      case 'MATCH':
        return {
          bg: '#10B981', // Emerald
          glow: 'rgba(16, 185, 129, 0.4)',
          text: 'VERIFIED MATCH',
          icon: <CheckCircle2 size={16} color="#FFFFFF" />,
        };
      case 'INVALID':
        return {
          bg: '#F59E0B', // Amber warning
          glow: 'rgba(245, 158, 11, 0.4)',
          text: 'UNREADABLE RECEIPT',
          icon: <FileX size={16} color="#FFFFFF" />,
        };
      case 'MISMATCH':
        return {
          bg: '#EF4444', // Fiery red
          glow: 'rgba(239, 68, 68, 0.5)',
          text: 'DATA DISCREPANCY',
          icon: <AlertTriangle size={16} color="#FFFFFF" />,
        };
      case 'WAITING':
      default:
        return {
          bg: '#6366F1', // Indigo/Purple
          glow: 'rgba(99, 102, 241, 0.3)',
          text: 'READY TO SCAN',
          icon: <ScanLine size={16} color="#FFFFFF" />,
        };
    }
  };

  const config = getStatusConfig();

  return (
    <View style={styles.container}>
      {/* Animated outer glowing layer */}
      <Animated.View
        style={[
          styles.glowLayer,
          {
            backgroundColor: config.glow,
            borderColor: config.bg,
          },
          animatedOutlineStyle,
        ]}
      />
      
      {/* Solid inner pill */}
      <View style={[styles.pill, { backgroundColor: config.bg }]}>
        {config.icon}
        <Text style={styles.text}>{config.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Space.md,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Space.md,
    paddingVertical: Space.xs + 2,
    borderRadius: Radius.full,
    gap: Space.xs,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 2,
  },
  glowLayer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: Radius.full,
    borderWidth: 1.5,
    zIndex: 1,
  },
  text: {
    color: '#FFFFFF',
    fontSize: FontSize.subtext,
    fontWeight: FontWeight.bold,
    letterSpacing: 1.0,
    fontFamily: 'Bungee',
  },
});
