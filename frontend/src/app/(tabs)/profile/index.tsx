import React, { useState } from "react";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { MoreHorizontal } from "lucide-react-native";
import { useRouter } from "expo-router";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import ProfileHeroCard from "./components/ProfileHeroCard";
import Dummy from "./components/dummy";
import ProfileInfoRow from "./components/ProfileInfoRow";
import ProfileActions from "./components/ProfileActions";
import useProfileData from "./hooks/useProfileData";
import BaseModal from "@/components/ui/BaseModal";
import AuthButton from "@/components/ui/AuthButton";
import AuthTextInput from "@/components/ui/AuthTextInput";
import { api } from "@/services/api";
import { validatePassword, validatePasswordMatch } from "@/utils/validation";
import { Lock } from "lucide-react-native";

import {
  TextColors,
  SemanticColors,
  BgColors,
  Space,
  FontSize,
  FontWeight,
} from "@/constants/tokens";
import CardSection from "./components/CardSection";

export default function ProfileScreen() {
  const { data, loading, refetch } = useProfileData();
  const router = useRouter();
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  // Edit Profile Form State
  const [editName, setEditName] = useState("");
  const [editStoreName, setEditStoreName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Change Password Form State
  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passErrorMsg, setPassErrorMsg] = useState("");
  const [passSuccessMsg, setPassSuccessMsg] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  if (loading || !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={TextColors.primary.DEFAULT} />
      </View>
    );
  }

  const EllipsisMenu = (
    <MoreHorizontal color={TextColors.primary.DEFAULT} size={28} />
  );

  const handleOpenEdit = () => {
    setEditName(data.name);
    setEditStoreName(data.storeName);
    setErrorMsg("");
    setIsEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    const trimmedName = editName.trim();
    const trimmedStore = editStoreName.trim();

    if (!trimmedName) {
      setErrorMsg("Full Name is required");
      return;
    }
    if (!trimmedStore) {
      setErrorMsg("Store Name is required");
      return;
    }

    try {
      setSaving(true);
      setErrorMsg("");
      await api.updateProfileData({ name: trimmedName, storeName: trimmedStore });
      refetch();
      setIsEditModalVisible(false);
    } catch (err: any) {
      console.error("Failed to update profile:", err);
      setErrorMsg(err.message || "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenChangePassword = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPassErrorMsg("");
    setPassSuccessMsg("");
    setIsPasswordModalVisible(true);
  };

  const handleChangePasswordSubmit = async () => {
    // Validate inputs
    if (!oldPassword) {
      setPassErrorMsg("Current Password is required");
      return;
    }

    const passError = validatePassword(newPassword);
    if (passError) {
      setPassErrorMsg(passError);
      return;
    }

    const matchError = validatePasswordMatch(newPassword, confirmPassword);
    if (matchError) {
      setPassErrorMsg(matchError);
      return;
    }

    try {
      setChangingPass(true);
      setPassErrorMsg("");
      await api.changePassword(oldPassword, newPassword);
      setPassSuccessMsg("Password updated successfully!");
      // Close automatically after 1.5 seconds
      setTimeout(() => {
        setIsPasswordModalVisible(false);
      }, 1500);
    } catch (err: any) {
      console.error("Failed to change password:", err);
      setPassErrorMsg(err.message || "Incorrect current password. Please try again.");
    } finally {
      setChangingPass(false);
    }
  };

  const handleLogoutConfirm = () => {
    setIsLogoutModalVisible(false);
    router.replace("/login");
  };

  return (
    <AppBaseLayout
      title="My Profile"
      headerRightElement={EllipsisMenu}
      scrollable
      contentStyle={styles.contentStyle}>
      <ProfileHeroCard name={data.name} plan={data.plan} />
      <CardSection data={data} />

      <ProfileActions
        onEdit={handleOpenEdit}
        onChangePassword={handleOpenChangePassword}
        onLogOut={() => setIsLogoutModalVisible(true)}
      />

      <Dummy />

      {/* Edit Profile Modal */}
      <BaseModal
        visible={isEditModalVisible}
        onClose={() => !saving && setIsEditModalVisible(false)}
        title="EDIT PROFILE">
        <View style={styles.modalBody}>
          <AuthTextInput
            label="Full Name"
            value={editName}
            onChangeText={(t) => {
              setEditName(t);
              setErrorMsg("");
            }}
            placeholder="Enter your full name"
            editable={!saving}
          />

          <AuthTextInput
            label="Store Name"
            value={editStoreName}
            onChangeText={(t) => {
              setEditStoreName(t);
              setErrorMsg("");
            }}
            placeholder="Enter your store name"
            editable={!saving}
          />

          {errorMsg ? (
            <Text style={styles.errorText}>{errorMsg}</Text>
          ) : null}

          <View style={styles.modalActions}>
            <AuthButton
              title={saving ? "SAVING..." : "SAVE CHANGES"}
              variant="primary"
              onPress={handleSaveProfile}
              disabled={saving}
              style={styles.actionButton}
            />
            <AuthButton
              title="CANCEL"
              variant="outline"
              onPress={() => setIsEditModalVisible(false)}
              disabled={saving}
              style={styles.actionButton}
            />
          </View>
        </View>
      </BaseModal>

      {/* Change Password Modal */}
      <BaseModal
        visible={isPasswordModalVisible}
        onClose={() => !changingPass && setIsPasswordModalVisible(false)}
        title="CHANGE PASSWORD">
        <View style={styles.modalBody}>
          <AuthTextInput
            icon={<Lock size={16} color={TextColors.primary.DEFAULT} />}
            label="Current Password"
            value={oldPassword}
            onChangeText={(t) => {
              setOldPassword(t);
              setPassErrorMsg("");
            }}
            placeholder="Enter current password"
            showToggle
            editable={!changingPass && !passSuccessMsg}
          />

          <AuthTextInput
            icon={<Lock size={16} color={TextColors.primary.DEFAULT} />}
            label="New Password"
            value={newPassword}
            onChangeText={(t) => {
              setNewPassword(t);
              setPassErrorMsg("");
            }}
            placeholder="Enter new password"
            showToggle
            editable={!changingPass && !passSuccessMsg}
          />

          <AuthTextInput
            icon={<Lock size={16} color={TextColors.primary.DEFAULT} />}
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              setPassErrorMsg("");
            }}
            placeholder="Re-enter new password"
            showToggle
            editable={!changingPass && !passSuccessMsg}
          />

          {passErrorMsg ? (
            <Text style={styles.errorText}>{passErrorMsg}</Text>
          ) : null}

          {passSuccessMsg ? (
            <Text style={[styles.errorText, { color: SemanticColors.success }]}>{passSuccessMsg}</Text>
          ) : null}

          <View style={styles.modalActions}>
            <AuthButton
              title={changingPass ? "UPDATING..." : "UPDATE PASSWORD"}
              variant="primary"
              onPress={handleChangePasswordSubmit}
              disabled={changingPass || !!passSuccessMsg}
              style={styles.actionButton}
            />
            <AuthButton
              title={passSuccessMsg ? "CLOSE" : "CANCEL"}
              variant="outline"
              onPress={() => setIsPasswordModalVisible(false)}
              disabled={changingPass}
              style={styles.actionButton}
            />
          </View>
        </View>
      </BaseModal>

      {/* Log Out Modal */}
      <BaseModal
        visible={isLogoutModalVisible}
        onClose={() => setIsLogoutModalVisible(false)}
        title="CONFIRM LOG OUT">
        <View style={styles.modalBody}>
          <Text style={styles.confirmText}>
            Are you sure you want to log out of your ECashHub account?
          </Text>
          <Text style={styles.subConfirmText}>
            You will need to log back in using your registered phone number and
            password to access your dashboard.
          </Text>

          <View style={styles.modalActions}>
            <AuthButton
              title="YES, LOG OUT"
              variant="danger"
              onPress={handleLogoutConfirm}
              style={styles.actionButton}
            />
            <AuthButton
              title="CANCEL"
              variant="outline"
              onPress={() => setIsLogoutModalVisible(false)}
              style={styles.actionButton}
            />
          </View>
        </View>
      </BaseModal>
    </AppBaseLayout>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: BgColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  contentStyle: {
    paddingTop: Space.sm,
    paddingBottom: Space["4xl"],
  },
  infoContainer: {
    marginBottom: Space.md,
  },
  modalBody: {
    gap: Space.md,
  },
  confirmText: {
    fontSize: FontSize.cardMetric,
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.semibold,
    lineHeight: 24,
    textAlign: "center",
  },
  subConfirmText: {
    fontSize: FontSize.body,
    color: TextColors.secondary,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: Space.md,
  },
  modalActions: {
    gap: Space.md,
    marginTop: Space.sm,
  },
  actionButton: {
    width: "100%",
  },
  errorText: {
    fontSize: FontSize.body,
    color: SemanticColors.danger,
    textAlign: "center",
    marginTop: -Space.xs,
  },
});
