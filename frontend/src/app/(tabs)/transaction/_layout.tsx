import React from 'react';
import { Stack } from 'expo-router';
import { BgColors } from '@/constants/tokens';

export default function TransactionLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BgColors.primary },
      }}
    />
  );
}
