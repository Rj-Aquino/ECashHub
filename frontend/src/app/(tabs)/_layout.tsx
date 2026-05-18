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
        name="home/index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="transaction/index"
        options={{
          title: 'Transactions',
        }}
      />
      <Tabs.Screen
        name="scanner/index"
        options={{
          title: 'Scanner',
        }}
      />
      <Tabs.Screen
        name="report/index"
        options={{
          title: 'Reports',
        }}
      />
      <Tabs.Screen
        name="profile/index"
        options={{
          title: 'Profile',
        }}
      />
    </Tabs>
  );
}
