import { SymbolView } from 'expo-symbols';
import { PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText, ThemedView } from '@/components/Themed';
import { SurfaceColors, Space } from '@/constants/tokens';

export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <ThemedView>
      <Pressable
        style={({ pressed }) => [styles.heading, pressed && styles.pressedHeading]}
        onPress={() => setIsOpen((value) => !value)}>
        <ThemedView lightColor={SurfaceColors.elevated} darkColor={SurfaceColors.elevated} style={styles.button}>
          <SymbolView
            name="chevron.right"
            size={14}
            weight="bold"
            tintColor={SurfaceColors.default}
            style={{ transform: [{ rotate: isOpen ? '-90deg' : '90deg' }] }}
          />
        </ThemedView>

        <ThemedText type="default">{title}</ThemedText>
      </Pressable>
      {isOpen && (
        <Animated.View entering={FadeIn.duration(200)}>
          <ThemedView lightColor={SurfaceColors.elevated} darkColor={SurfaceColors.elevated} style={styles.content}>
            {children}
          </ThemedView>
        </Animated.View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
  },
  pressedHeading: {
    opacity: 0.7,
  },
  button: {
    width: Space['2xl'],
    height: Space['2xl'],
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    marginTop: Space.md,
    borderRadius: Space.md,
    marginLeft: Space['2xl'],
    padding: Space['2xl'],
  },
});
