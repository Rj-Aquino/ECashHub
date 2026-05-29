import React from "react";
import { View, StyleSheet } from "react-native";

import AuthButton from "@/components/ui/AuthButton";
import { Space, TailwindColors, TextColors } from "@/constants/tokens";
import { Button, ButtonGroup, ButtonTitle } from "@/components/ui/Button";
import { LogOut, SquarePen, Trash2 } from "lucide-react-native";

// ============================================================
// ProfileActions
// ============================================================

interface ProfileActionsProps {
  onEdit: () => void;
  onChangePassword: () => void;
  onLogOut: () => void;
}

export default function ProfileActions({
  onEdit,
  onChangePassword,
  onLogOut,
}: ProfileActionsProps) {
  return (
    <>
      <ButtonGroup orientation="vertical" style={styles.container}>
        {/* Edit */}
        <Button size="lg" fullWidth onPress={onEdit}>
          <SquarePen color={TextColors.primary.DEFAULT} size={20} />
          <ButtonTitle style={{ color: TextColors.primary.DEFAULT }}>
            Edit Profile
          </ButtonTitle>
        </Button>

        {/* Change Password */}
        <Button size="lg" variant="outline" fullWidth onPress={onChangePassword}>
          <ButtonTitle style={{ color: TextColors.primary.DEFAULT }}>
            Change Password
          </ButtonTitle>
        </Button>

        {/* Log Out */}
        <Button
          size="lg"
          variant="outline"
          fullWidth
          style={styles.deleteButton}
          onPress={onLogOut}>
          <LogOut color={TailwindColors.red.DEFAULT} size={20} />
          <ButtonTitle style={{ color: TailwindColors.red.DEFAULT }}>
            Log Out
          </ButtonTitle>
        </Button>
      </ButtonGroup>

      {/* <View style={styles.container}>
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
      </View> */}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Space.xl,
    gap: Space.md,
  },
  deleteButton: {
    borderColor: TailwindColors.red.DEFAULT,
    backgroundColor: TailwindColors.red[20],
  },
  button: {
    // Override the Bungee uppercase styling for these specific buttons to match mockup (title case, regular bold font)
    // Actually, AuthButton doesn't use Bungee, it uses bold. So it's fine.
  },
});
