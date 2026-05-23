import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import {
  TextColors,
  AccentColors,
  SurfaceColors,
  FontSize,
  FontWeight,
  Space,
} from '@/constants/tokens';

// ============================================================
// HomeHeader
// ============================================================

interface HomeHeaderProps {
  name: string;
}

export default function HomeHeader({ name }: HomeHeaderProps) {
  // Simple time-of-day greeting
  const hour = new Date().getHours();
  let greeting = 'GOOD EVENING';
  if (hour < 12) {
    greeting = 'GOOD MORNING';
  } else if (hour < 18) {
    greeting = 'GOOD AFTERNOON';
  }

  // Get initials
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.greeting}>
          {greeting}, {name.toUpperCase()}!
        </Text>
        <Text style={styles.brand}>E-CASHHUB</Text>
      </View>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Space.lg,
    paddingTop: Space.xl,
  },
  textContainer: {
    flex: 1,
  },
  greeting: {
    fontFamily: 'Bungee',
    fontSize: FontSize.pageHeader,
    color: TextColors.primary,
    marginBottom: Space.xs,
  },
  brand: {
    fontFamily: 'Bungee',
    fontSize: FontSize.cardMetric,
    color: AccentColors.default,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SurfaceColors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Space.md,
  },
  avatarText: {
    fontFamily: 'Bungee',
    fontSize: FontSize.cardMetric,
    color: TextColors.primary,
  },
});
