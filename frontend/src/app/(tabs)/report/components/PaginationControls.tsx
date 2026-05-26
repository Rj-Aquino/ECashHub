import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

import {
  TextColors,
  AccentColors,
  Space,
  Radius,
  FontSize,
} from "@/constants/tokens";

// ============================================================
// PaginationControls
// ============================================================

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function PaginationControls({
  currentPage,
  totalPages,
  onPrev,
  onNext,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPrev}
        disabled={currentPage === 1}
        style={[styles.btn, currentPage === 1 && styles.btnDisabled]}>
        <ChevronLeft color={TextColors.primary.DEFAULT} size={20} />
      </Pressable>

      <Text style={styles.pageText}>
        Page {currentPage} of {totalPages}
      </Text>

      <Pressable
        onPress={onNext}
        disabled={currentPage === totalPages}
        style={[styles.btn, currentPage === totalPages && styles.btnDisabled]}>
        <ChevronRight color={TextColors.primary.DEFAULT} size={20} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Space.lg,
    marginBottom: Space.xl,
  },
  btn: {
    backgroundColor: "rgba(34, 211, 238, 0.1)",
    borderWidth: 1,
    borderColor: AccentColors.default,
    padding: Space.xs,
    borderRadius: Radius.sm,
  },
  btnDisabled: {
    opacity: 0.3,
  },
  pageText: {
    fontSize: FontSize.body,
    fontWeight: "bold",
    color: TextColors.primary.DEFAULT,
  },
});
