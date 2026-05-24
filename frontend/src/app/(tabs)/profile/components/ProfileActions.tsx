import React from 'react';
import { View, StyleSheet } from 'react-native';

import AuthButton from '@/components/ui/AuthButton';
import { Space } from '@/constants/tokens';

// ============================================================
// ProfileActions
// ============================================================

interface ProfileActionsProps {
  onEdit: () => void;
  onLogOut: () => void;
}

export default function ProfileActions({ onEdit, onLogOut }: ProfileActionsProps) {
  return (
    <View style={styles.container}>
      <AuthButton
        title="Edit Profile"
        variant="primary"
        onPress={onEdit}
        style={styles.button}
      />
      <AuthButton
        title="Log Out"
        variant="danger"
        onPress={onLogOut}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Space.xl,
    gap: Space.md,
  },
  button: {
    // Override the Bungee uppercase styling for these specific buttons to match mockup (title case, regular bold font)
    // Actually, AuthButton doesn't use Bungee, it uses bold. So it's fine.
  },
});
