import { Stack } from 'expo-router';

import { BgColors } from '@/constants/tokens';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: BgColors.primary },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="setup" />
      <Stack.Screen name="forgotPassword" />
      <Stack.Screen name="changePassword" />
    </Stack>
  );
}
