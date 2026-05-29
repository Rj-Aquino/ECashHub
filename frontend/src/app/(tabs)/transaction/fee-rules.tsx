import React, { useState } from "react";
import { View, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import RuleCard from "./components/RuleCard";
import RuleFormModal from "./components/RuleFormModal";
import useFeeRules, { FeeRule } from "./hooks/useFeeRules";
import BaseModal from "@/components/ui/BaseModal";

import { Space, TextColors, TailwindColors } from "@/constants/tokens";
import { Button, ButtonTitle, ButtonGroup } from "@/components/ui/Button";
import { Plus, Trash2 } from "lucide-react-native";

// ============================================================
// FeeRulesScreen
// ============================================================

export default function FeeRulesScreen() {
  const router = useRouter();
  const { rules, addRule, editRule, deleteRule, transactionCountByRule } = useFeeRules();

  // State Management
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<FeeRule | null>(null);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);



  const openAddModal = () => {
    setEditingRule(null);
    setModalVisible(true);
  };

  const openEditModal = (rule: FeeRule) => {
    setEditingRule(rule);
    setModalVisible(true);
  };

  const openDeleteConfirm = (id: string) => {
    setDeleteTargetId(id);
    setIsDeleteModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (deleteTargetId) {
      deleteRule(deleteTargetId);
    }
    setIsDeleteModalVisible(false);
    setDeleteTargetId(null);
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
      onBack={() => router.back()}
      scrollable
      contentStyle={styles.content}>
      <View style={styles.listContainer}>
        {rules.map((rule) => (
          <RuleCard
            key={rule.id}
            rule={rule}
            transactionCount={transactionCountByRule[rule.id] ?? 0}
            onEdit={() => openEditModal(rule)}
            onDelete={() => openDeleteConfirm(rule.id)}
          />
        ))}
      </View>

      <Button size="lg" style={styles.addButton} onPress={openAddModal}>
        <Plus color={TextColors.primary.DEFAULT} />
      </Button>

      {/* Delete Confirmation Modal */}
      <BaseModal
        visible={isDeleteModalVisible}
        onClose={() => setIsDeleteModalVisible(false)}
        title="Confirm Delete"
      >
        <Text style={{ marginBottom: Space.sm, textAlign: 'center', color: TextColors.primary.DEFAULT }}>
          Are you sure you want to delete this fee rule?
        </Text>
        <ButtonGroup style={{ width: '100%', flexDirection: 'row', gap: Space.md }}>
          <Button variant="outline" style={{ flex: 1 }} onPress={() => setIsDeleteModalVisible(false)}>
            <ButtonTitle>Cancel</ButtonTitle>
          </Button>
          <Button style={{ flex: 1, backgroundColor: '#EF4444' }} onPress={handleConfirmDelete}>
            <ButtonTitle style={{ color: '#FFFFFF' }}>Delete</ButtonTitle>
          </Button>
        </ButtonGroup>
      </BaseModal>

      {/* Edit Modal */}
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
});
