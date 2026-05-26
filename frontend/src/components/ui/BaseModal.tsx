import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import { X } from "lucide-react-native";
import {
  BgColors,
  TextColors,
  BorderColors,
  FontSize,
  Space,
  Radius,
} from "@/constants/tokens";

interface BaseModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function BaseModal({
  visible,
  onClose,
  title,
  children,
}: BaseModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <Pressable
              hitSlop={10}
              onPress={onClose}
              style={styles.closeButton}>
              <X color={TextColors.primary.DEFAULT} size={20} />
            </Pressable>
          </View>
          <View style={styles.body}>{children}</View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(2, 6, 23, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: Space.lg,
  },
  modalContent: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: BgColors.secondary,
    borderWidth: 1,
    borderColor: BorderColors.strong,
    borderRadius: Radius.lg,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Space.lg,
    paddingTop: Space.lg,
    paddingBottom: Space.md,
    borderBottomWidth: 1,
    borderBottomColor: BorderColors.default,
  },
  title: {
    fontFamily: "Bungee",
    fontSize: FontSize.cardMetric,
    color: TextColors.primary.DEFAULT,
    flex: 1,
    marginRight: Space.md,
  },
  closeButton: {
    padding: Space.xs,
  },
  body: {
    padding: Space.lg,
  },
});
