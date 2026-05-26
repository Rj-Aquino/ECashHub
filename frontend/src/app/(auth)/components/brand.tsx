import { FontSize, FontWeight, TextColors } from "@/constants/tokens";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

export default function Brand() {
  return (
    <View style={styles.layout}>
      {/* Logo */}
      <View style={styles.logo}>
        <Image
          source={require("../../../../assets/images/ecashhub-logo.png")}
          style={{ width: 90, height: 90 }}
          contentFit="contain"
        />
      </View>

      {/* Text */}
      <Text style={[styles.text, styles.brandName]}>E-Cash Hub</Text>

      <Text style={[styles.text, styles.tagline]}>
        A Smart Profit Tracking System for Sari-Sari Store
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layout: {
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    borderWidth: 1,
    borderColor: "rgba(81, 162, 255, 0.3)",
    borderRadius: 16,
    padding: 12,
  },
  text: {
    color: TextColors.primary.DEFAULT,
    textAlign: "center",
  },
  brandName: {
    fontSize: FontSize.xl5,
    fontWeight: FontWeight.bold,
  },
  tagline: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    maxWidth: 260,
  },
});
