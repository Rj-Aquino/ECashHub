import React from 'react';
import { Tabs } from 'expo-router';

import NavBar from '@/components/NavBar/NavBar';
import { BgColors } from '@/constants/tokens';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <NavBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: BgColors.primary },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="transaction"
        options={{
          title: 'Transactions',
        }}
      />
      <Tabs.Screen
        name="scanner"
        options={{
          title: 'Scanner',
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: 'Reports',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
        }}
      />
    </Tabs>
  );
}
