import React, { useEffect, useRef } from 'react';
import { Alert, Animated, Platform, View, Text, StyleSheet } from 'react-native';
import { useToast } from '@gluestack-ui/themed';

import {
  SemanticColors,
  TextColors,
  ToastBgColors,
  Radius,
  Space,
  FontSize,
  FontWeight,
} from '@/constants/tokens';

// ─── Toast color map ─────────────────────────────────────────────────────── //
const ACTION_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  success: { bg: ToastBgColors.success, border: SemanticColors.success, text: SemanticColors.success },
  error:   { bg: ToastBgColors.error,   border: SemanticColors.danger,  text: SemanticColors.danger },
  warning: { bg: ToastBgColors.warning, border: SemanticColors.warning, text: SemanticColors.warning },
  info:    { bg: ToastBgColors.info,    border: SemanticColors.info,    text: SemanticColors.info },
};

// ─── Animated Toast Wrapper ──────────────────────────────────────────────── //
// Handles slide-in from top/bottom + fade, and slide-out + fade on dismiss.
interface AnimatedToastProps {
  id: string;
  title: string;
  message?: string;
  action: 'success' | 'error' | 'warning' | 'info';
  placement: 'top' | 'bottom';
}

const AnimatedToastItem: React.FC<AnimatedToastProps> = ({
  id,
  title,
  message,
  action,
  placement,
}) => {
  const translateY = useRef(
    new Animated.Value(placement === 'top' ? -60 : 60)
  ).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  const colors = ACTION_COLORS[action] ?? ACTION_COLORS.info;

  useEffect(() => {
    // Pop-in animation
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 18,
        stiffness: 200,
        mass: 0.8,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        damping: 14,
        stiffness: 180,
      }),
    ]).start();

    // Auto slide-out just before Gluestack removes the toast (duration - 350ms)
    const slideOutTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: placement === 'top' ? -60 : 60,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.92,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }, 2650);

    return () => clearTimeout(slideOutTimer);
  }, []);

  return (
    <Animated.View
      style={{
        transform: [{ translateY }, { scale }],
        opacity,
        // Gives iOS-native feel with a slight shadow
        ...Platform.select({
          ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
          },
          android: {
            elevation: 6,
          },
        }),
      }}
    >
      <View
        nativeID={`toast-${id}`}
        style={[
          toastStyles.container,
          { backgroundColor: colors.bg, borderLeftColor: colors.border },
        ]}
      >
        <View style={toastStyles.content}>
          <Text style={[toastStyles.title, { color: colors.text }]}>{title}</Text>
          {message ? (
            <Text style={toastStyles.description}>{message}</Text>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
};

const toastStyles = StyleSheet.create({
  container: {
    borderRadius: Radius.md,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
    borderLeftWidth: 4,
    minWidth: 260,
  },
  content: {
    gap: Space.xs,
  },
  title: {
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
  },
  description: {
    fontSize: 13,
    color: TextColors.primary.DEFAULT,
    opacity: 0.8,
  },
});

// ─── Hook ────────────────────────────────────────────────────────────────── //

export const useAppAlerts = () => {
  const gluestackToast = useToast();

  /*
   * HOW TO USE IN EXPO:
   *
   *   import { useAppAlerts } from "@/hooks/useAppAlerts";
   *
   *   export default function MyScreen() {
   *     const { swal, toast, sileo } = useAppAlerts();
   *
   *     const handleDelete = () => {
   *       swal.confirm('Are you sure?', 'This action cannot be undone.').then((result) => {
   *         if (result.isConfirmed) {
   *           toast.success('Deleted successfully!');
   *         }
   *       });
   *     };
   *   }
   *
   * NOTE: Wrap your root component with <GluestackUIProvider> so useToast() works.
   */

  const renderToast = (
    title: string,
    message: string | undefined,
    action: 'success' | 'error' | 'warning' | 'info',
    placement: 'top' | 'bottom' = 'top'
  ): void => {
    const toastId = `toast-${Date.now()}-${Math.random()}`;
    gluestackToast.show({
      id: toastId,
      placement,
      duration: 3000,
      render: ({ id }: { id: string }) => (
        <AnimatedToastItem
          id={id}
          title={title}
          message={message}
          action={action}
          placement={placement}
        />
      ),
    });
  };

  // ── SWEET ALERT 2  →  React Native Alert (Promise-wrapped) ───────────── //
  const swal = {
    success: (title: string, text = ''): void =>
      Alert.alert(`✅ ${title}`, text),

    error: (title: string, text = ''): void =>
      Alert.alert(`❌ ${title}`, text),

    warning: (title: string, text = ''): void =>
      Alert.alert(`⚠️ ${title}`, text),

    info: (title: string, text = ''): void =>
      Alert.alert(`ℹ️ ${title}`, text),

    confirm: (title: string, text = ''): Promise<{ isConfirmed: boolean }> =>
      new Promise<{ isConfirmed: boolean }>((resolve) => {
        Alert.alert(title, text, [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve({ isConfirmed: false }),
          },
          {
            text: 'Confirm',
            style: 'destructive',
            onPress: () => resolve({ isConfirmed: true }),
          },
        ]);
      }),

    // Native has no built-in loading state — use a custom Modal component instead.
    loading: (_title = 'Loading...'): void => {
      console.warn(
        '[useAppAlerts] swal.loading() is not supported natively. ' +
        'Use a custom loading Modal or ActivityIndicator overlay instead.'
      );
    },

    close: (): void => {
      // React Native Alerts close automatically on button press.
    },
  };

  // ── MANTINE TOAST  →  Gluestack top toasts ───────────────────────────── //
  const toast = {
    success: (message: string, title = 'Success'): void =>
      renderToast(title, message, 'success', 'top'),
    error: (message: string, title = 'Error'): void =>
      renderToast(title, message, 'error', 'top'),
    warning: (message: string, title = 'Warning'): void =>
      renderToast(title, message, 'warning', 'top'),
    info: (message: string, title = 'Info'): void =>
      renderToast(title, message, 'info', 'top'),
  };

  // ── SILEO  →  Gluestack bottom toasts ────────────────────────────────── //
  const sileo = {
    success: (message: string, title = 'Success'): void =>
      renderToast(title, message, 'success', 'bottom'),
    error: (message: string, title = 'Error'): void =>
      renderToast(title, message, 'error', 'bottom'),
    warning: (message: string, title = 'Warning'): void =>
      renderToast(title, message, 'warning', 'bottom'),
    info: (message: string, title = 'Info'): void =>
      renderToast(title, message, 'info', 'bottom'),
  };

  // ── Legacy aliases (backward compat) ─────────────────────────────────── //
  const showSuccessAlert = (title: string, text: string): void =>
    swal.success(title, text);
  const showErrorAlert = (title: string, text: string): void =>
    swal.error(title, text);
  const showConfirmationAlert = (
    title: string,
    text: string
  ): Promise<{ isConfirmed: boolean }> => swal.confirm(title, text);

  return {
    swal,
    toast,
    sileo,
    showSuccessAlert,
    showErrorAlert,
    showConfirmationAlert,
  };
};