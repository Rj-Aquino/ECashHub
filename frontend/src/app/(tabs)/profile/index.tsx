import React, { useState } from "react";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { MoreHorizontal } from "lucide-react-native";
import { useRouter } from "expo-router";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import ProfileHeroCard from "./components/ProfileHeroCard";
import ProfileInfoRow from "./components/ProfileInfoRow";
import ProfileActions from "./components/ProfileActions";
import useProfileData from "./hooks/useProfileData";
import BaseModal from "@/components/ui/BaseModal";
import AuthButton from "@/components/ui/AuthButton";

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
  const { data, loading } = useProfileData();
  const router = useRouter();
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);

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

  const formatCurrency = (val: number) =>
    `₱ ${val.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatNumber = (val: number) => val.toLocaleString("en-US");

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

      {/* <View style={styles.infoContainer}>
        <ProfileInfoRow
          label="Total Profit"
          value={formatCurrency(data.totalProfit)}
          valueColor={SemanticColors.success}
        />
        <ProfileInfoRow
          label="Transactions"
          value={formatNumber(data.transactions)}
        />
        <ProfileInfoRow label="Member Since" value={data.memberSince} />
        <ProfileInfoRow label="Store Name" value={data.storeName} />
        <ProfileInfoRow
          label="SMS Permission"
          value={data.smsPermission}
          valueColor={
            data.smsPermission === "GRANTED"
              ? SemanticColors.success
              : SemanticColors.danger
          }
        />
      </View> */}

      <ProfileActions
        onEdit={() => console.log("Edit tapped")}
        onLogOut={() => setIsLogoutModalVisible(true)}
      />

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
});
