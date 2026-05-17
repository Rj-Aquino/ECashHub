import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  Home,
  ArrowLeftRight,
  BarChart3,
  CircleUserRound,
} from 'lucide-react-native';

import {
  BgColors,
  AccentColors,
  GlowColors,
  TextColors,
  BorderColors,
  FontSize,
  FontWeight,
  Space,
  Radius,
} from '@/constants/tokens';

// ============================================================
// NavBar — Custom bottom tab bar for ECashHub
// ============================================================
//
// Drop-in replacement for the default Expo Router tab bar.
// Features:
//   • Animated icon color + scale transitions on tab switch
//   • Raised center button with the ECashHub logo + glow
//   • Responsive layout using flex (adapts to any screen width)
//   • Safe area inset handling for notched devices
//
// USAGE (in tabs/_layout.tsx):
//   <Tabs tabBar={(props) => <NavBar {...props} />}>
//     ...
//   </Tabs>
// ============================================================

// ── Tab config ───────────────────────────────────────────────

type TabIconComponent = (props: { color: string; size: number }) => React.JSX.Element | null;

interface TabConfig {
  key: string;
  label: string;
  icon: TabIconComponent;
  isCenter?: boolean;
}

const TAB_CONFIG: TabConfig[] = [
  { key: 'home', label: 'HOME', icon: ({ color, size }) => <Home color={color} size={size} /> },
  { key: 'transaction', label: 'TRANSACTIONS', icon: ({ color, size }) => <ArrowLeftRight color={color} size={size} /> },
  { key: 'scanner', label: '', isCenter: true, icon: () => null },
  { key: 'report', label: 'REPORTS', icon: ({ color, size }) => <BarChart3 color={color} size={size} /> },
  { key: 'profile', label: 'PROFILE', icon: ({ color, size }) => <CircleUserRound color={color} size={size} /> },
];

// ── Animated Tab Item ────────────────────────────────────────

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface NavBarTabProps {
  config: TabConfig;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
  iconSize: number;
}

function NavBarTab({ config, isFocused, onPress, onLongPress, iconSize }: NavBarTabProps) {
  const progress = useSharedValue(isFocused ? 1 : 0);

  React.useEffect(() => {
    progress.value = withTiming(isFocused ? 1 : 0, {
      duration: 250,
      easing: Easing.out(Easing.cubic),
    });
  }, [isFocused]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withSpring(isFocused ? 1.12 : 1, {
          damping: 15,
          stiffness: 180,
        }),
      },
    ],
  }));

  const animatedLabelStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isFocused ? 1 : 0.55, { duration: 200 }),
  }));

  const iconColor = isFocused ? AccentColors.default : TextColors.secondary;
  const labelColor = isFocused ? AccentColors.default : TextColors.secondary;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={config.label}
      style={styles.tabItem}
    >
      <Animated.View style={animatedIconStyle}>
        {config.icon({ color: iconColor, size: iconSize })}
      </Animated.View>
      <Animated.View style={animatedLabelStyle}>
        <Text
          style={[
            styles.tabLabel,
            { color: labelColor },
          ]}
          numberOfLines={1}
        >
          {config.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

// ── Center Button ────────────────────────────────────────────

interface CenterButtonProps {
  onPress: () => void;
  size: number;
}

function NavBarCenterButton({ onPress, size }: CenterButtonProps) {
  const glowAnim = useSharedValue(0);

  React.useEffect(() => {
    glowAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1, // infinite
      false
    );
  }, []);

  const animatedGlow = useAnimatedStyle(() => ({
    shadowOpacity: 0.3 + glowAnim.value * 0.25,
    shadowRadius: 8 + glowAnim.value * 8,
  }));

  const animatedScale = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + glowAnim.value * 0.03 }],
  }));

  return (
    <View style={styles.centerButtonWrapper}>
      <AnimatedPressable
        onPress={onPress}
        style={[
          styles.centerButton,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          animatedGlow,
          animatedScale,
        ]}
        accessibilityRole="button"
        accessibilityLabel="ECashHub Home"
      >
        <Image
          source={require('../../../assets/images/logo-glow.png')}
          style={{
            width: size * 0.55,
            height: size * 0.55,
          }}
          contentFit="contain"
        />
      </AnimatedPressable>
    </View>
  );
}

// ── Main NavBar ──────────────────────────────────────────────

export default function NavBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  // Responsive sizing
  const isSmallScreen = width < 380;
  const iconSize = isSmallScreen ? 20 : 24;
  const centerSize = isSmallScreen ? 56 : 64;
  const barPaddingTop = Space.sm;

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: Math.max(insets.bottom, Space.sm),
          paddingTop: barPaddingTop,
        },
      ]}
    >
      {TAB_CONFIG.map((tabConfig, index) => {
        // ── Center button ──
        if (tabConfig.isCenter) {
          return (
            <NavBarCenterButton
              key="center"
              onPress={() => {
                const scannerRoute = state.routes.find(r => r.name === 'scanner');
                if (scannerRoute) {
                  navigation.navigate(scannerRoute.name);
                }
              }}
              size={centerSize}
            />
          );
        }

        // ── Regular tab ──
        // Find the matching route in the navigation state
        const routeIndex = state.routes.findIndex(r => r.name === tabConfig.key);
        if (routeIndex === -1) return null;

        const route = state.routes[routeIndex];
        const { options } = descriptors[route.key];
        const isFocused = state.index === routeIndex;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <NavBarTab
            key={tabConfig.key}
            config={tabConfig}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
            iconSize={iconSize}
          />
        );
      })}
    </View>
  );
}

// ── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: BgColors.secondary,
    borderTopWidth: 1,
    borderTopColor: BorderColors.default,
    // Subtle top shadow for depth
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Space.sm,
    gap: Space.xs,
  },
  tabLabel: {
    fontSize: FontSize.nav,
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  centerButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    // Push the button up so it overlaps the bar
    marginTop: -28,
    marginBottom: Space.xs,
  },
  centerButton: {
    backgroundColor: BgColors.primary,
    borderWidth: 2,
    borderColor: AccentColors.default,
    alignItems: 'center',
    justifyContent: 'center',
    // Glow effect
    shadowColor: GlowColors.source,
    shadowOffset: { width: 0, height: 0 },
    ...Platform.select({
      android: {
        elevation: 8,
      },
    }),
  },
});
