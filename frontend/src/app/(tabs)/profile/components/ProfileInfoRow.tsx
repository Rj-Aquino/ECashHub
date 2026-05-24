import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import {
  TextColors,
  BorderColors,
  Space,
  FontSize,
  FontWeight,
} from '@/constants/tokens';

// ============================================================
// ProfileInfoRow
// ============================================================

interface ProfileInfoRowProps {
  label: string;
  value: string | number;
  valueColor?: string;
  useBungeeValue?: boolean;
}

export default function ProfileInfoRow({
  label,
  value,
  valueColor = TextColors.inverse,
  useBungeeValue = true,
}: ProfileInfoRowProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      <Text
        style={[
          styles.value,
          { color: valueColor },
          useBungeeValue && styles.bungeeFont,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Space.lg,
    borderBottomWidth: 1,
    borderBottomColor: BorderColors.default,
  },
  label: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    color: TextColors.secondary,
  },
  value: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
  },
  bungeeFont: {
    fontFamily: 'Bungee',
  },
});
