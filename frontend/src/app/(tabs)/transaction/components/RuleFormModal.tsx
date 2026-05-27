import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Modal, Pressable, Switch } from "react-native";

import GlassCard from "@/components/ui/GlassCard";
import AuthTextInput from "@/components/ui/AuthTextInput";
import AuthButton from "@/components/ui/AuthButton";
import {
  TextColors,
  SemanticColors,
  BorderColors,
  Space,
  FontSize,
} from "@/constants/tokens";
import type { FeeRule } from "../hooks/useFeeRules";

// ============================================================
// RuleFormModal
// ============================================================

interface RuleFormModalProps {
  visible: boolean;
  ruleToEdit: FeeRule | null;
  onClose: () => void;
  onSave: (
    min: number,
    max: number | null,
    fee: number,
  ) => { error?: string; success?: boolean };
}

export default function RuleFormModal({
  visible,
  ruleToEdit,
  onClose,
  onSave,
}: RuleFormModalProps) {
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [isNoMax, setIsNoMax] = useState(false);
  const [fee, setFee] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Populate form when editing an existing rule
  useEffect(() => {
    if (visible) {
      if (ruleToEdit) {
        setMinAmount(ruleToEdit.minAmount.toString());
        if (ruleToEdit.maxAmount === null) {
          setIsNoMax(true);
          setMaxAmount("");
        } else {
          setIsNoMax(false);
          setMaxAmount(ruleToEdit.maxAmount.toString());
        }
        setFee(ruleToEdit.fee.toString());
      } else {
        // Reset for adding new rule
        setMinAmount("");
        setMaxAmount("");
        setIsNoMax(false);
        setFee("");
      }
      setErrorMsg("");
    }
  }, [visible, ruleToEdit]);

  const handleSave = () => {
    const parsedMin = parseFloat(minAmount);
    const parsedMax = isNoMax ? null : parseFloat(maxAmount);
    const parsedFee = parseFloat(fee);

    if (
      isNaN(parsedMin) ||
      isNaN(parsedFee) ||
      (!isNoMax && isNaN(parsedMax as number))
    ) {
      setErrorMsg("Please enter valid numeric values.");
      return;
    }

    const result = onSave(parsedMin, parsedMax, parsedFee);
    if (result.error) {
      setErrorMsg(result.error);
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.modalContent}>
          <GlassCard variant="elevated" glow>
            <Text style={styles.title}>
              {ruleToEdit ? "EDIT RULE" : "ADD NEW RULE"}
            </Text>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <AuthTextInput
              label="Minimum Amount (₱)"
              value={minAmount}
              onChangeText={(val) => {
                setMinAmount(val.replace(/[^0-9.]/g, ""));
                setErrorMsg("");
              }}
              keyboardType="numeric"
              placeholder="e.g. 1"
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>No Maximum (And Above)</Text>
              <Switch
                value={isNoMax}
                onValueChange={setIsNoMax}
                trackColor={{
                  false: BorderColors.default,
                  true: SemanticColors.success,
                }}
              />
            </View>

            {!isNoMax && (
              <AuthTextInput
                label="Maximum Amount (₱)"
                value={maxAmount}
                onChangeText={(val) => {
                  setMaxAmount(val.replace(/[^0-9.]/g, ""));
                  setErrorMsg("");
                }}
                keyboardType="numeric"
                placeholder="e.g. 100"
              />
            )}

            <AuthTextInput
              label="Fee (₱)"
              value={fee}
              onChangeText={(val) => {
                setFee(val.replace(/[^0-9.]/g, ""));
                setErrorMsg("");
              }}
              keyboardType="numeric"
              placeholder="e.g. 5"
            />

            <View style={styles.actions}>
              <View style={styles.btnWrapper}>
                <AuthButton
                  title="CANCEL"
                  variant="outline"
                  onPress={onClose}
                />
              </View>
              <View style={styles.btnWrapper}>
                <AuthButton title="SAVE" onPress={handleSave} />
              </View>
            </View>
          </GlassCard>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    maxWidth: 400,
  },
  title: {
    fontFamily: "Bungee",
    fontSize: FontSize.pageHeader,
    color: TextColors.primary.DEFAULT,
    textAlign: "center",
    marginBottom: Space.lg,
  },
  errorText: {
    color: SemanticColors.danger,
    marginBottom: Space.md,
    textAlign: "center",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Space.md,
    paddingHorizontal: Space.xs,
  },
  switchLabel: {
    color: TextColors.primary.DEFAULT,
    fontSize: FontSize.body,
  },
  actions: {
    flexDirection: "row",
    gap: Space.sm,
    marginTop: Space.md,
  },
  btnWrapper: {
    flex: 1,
  },
});
