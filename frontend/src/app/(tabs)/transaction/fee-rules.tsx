import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import AuthButton from "@/components/ui/AuthButton";
import RuleCard from "./components/RuleCard";
import RuleFormModal from "./components/RuleFormModal";
import useFeeRules, { FeeRule } from "./hooks/useFeeRules";

import { Primary, Space, TextColors } from "@/constants/tokens";
import { Button, ButtonTitle } from "@/components/ui/Button";
import { Plus } from "lucide-react-native";

// ============================================================
// FeeRulesScreen
// ============================================================

export default function FeeRulesScreen() {
  const router = useRouter();
  const { rules, addRule, editRule, deleteRule } = useFeeRules();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<FeeRule | null>(null);

  const openAddModal = () => {
    setEditingRule(null);
    setModalVisible(true);
  };

  const openEditModal = (rule: FeeRule) => {
    setEditingRule(rule);
    setModalVisible(true);
  };

  const handleSave = (min: number, max: number | null, fee: number) => {
    if (editingRule) {
      return editRule(editingRule.id, min, max, fee);
    } else {
      return addRule(min, max, fee);
    }
  };

  return (
    <AppBaseLayout
      title="Fee Rules"
      description="Manage transaction fee structures"
      // headerRight="Digital Wallet Services Fees"
      onBack={() => router.back()}
      scrollable
      contentStyle={styles.content}>
      <View style={styles.listContainer}>
        {rules.map((rule) => (
          <RuleCard
            key={rule.id}
            rule={rule}
            onEdit={() => openEditModal(rule)}
            onDelete={() => deleteRule(rule.id)}
          />
        ))}
      </View>

      <Button size="lg" style={styles.addButton} onPress={openAddModal}>
        <Plus color={TextColors.primary.DEFAULT} />
        {/* <ButtonTitle>Add New Rule</ButtonTitle> */}
      </Button>

      {/* <View style={styles.footer}>
        <Button variant="outline">
          <Plus size={18} color={Primary.default} />
          <ButtonTitle>Add New Rule</ButtonTitle>
        </Button>
        <AuthButton
          title="+ Add New Rule"
          variant="outline"
          onPress={openAddModal}
        />
      </View> */}

      <RuleFormModal
        visible={modalVisible}
        ruleToEdit={editingRule}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </AppBaseLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: Space.md,
    paddingBottom: Space["4xl"],
  },
  listContainer: {
    marginBottom: Space.xl,
    gap: 10,
  },
  addButton: {
    alignSelf: "flex-start",

    position: "absolute",
    bottom: 32,
    right: 16,
  },
  footer: {
    paddingHorizontal: Space.sm,
  },
});
