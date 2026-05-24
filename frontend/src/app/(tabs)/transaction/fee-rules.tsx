import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';

import AppBaseLayout from '@/components/layout/AppBaseLayout';
import AuthButton from '@/components/ui/AuthButton';
import RuleCard from './components/RuleCard';
import RuleFormModal from './components/RuleFormModal';
import useFeeRules, { FeeRule } from './hooks/useFeeRules';

import { Space } from '@/constants/tokens';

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
      title="FEE RULES"
      headerRight="Digital Wallet Services Fees"
      onBack={() => router.back()}
      scrollable
      contentStyle={styles.content}
    >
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

      <View style={styles.footer}>
        <AuthButton
          title="+ Add New Rule"
          variant="outline"
          onPress={openAddModal}
        />
      </View>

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
    paddingBottom: Space['4xl'],
  },
  listContainer: {
    marginBottom: Space.xl,
  },
  footer: {
    paddingHorizontal: Space.sm,
  },
});
