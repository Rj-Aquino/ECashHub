import { FontSize, FontWeight, TextColors } from "@/constants/tokens";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

function Section({
  style,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View style={[sectionStyles.layout, style]} {...props} />;
}

function SectionHeader({
  style,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View style={[sectionHeaderStyles.layout, style]} {...props} />;
}

function SectionTitle({
  style,
  ...props
}: React.ComponentProps<typeof Text> & React.RefAttributes<Text>) {
  return <Text style={[sectionTitleStyles.layout, style]} {...props} />;
}

function SectionContent({
  style,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View style={[sectionContentStyles.layout, style]} {...props} />;
}

const sectionStyles = StyleSheet.create({
  layout: {
    gap: 10,
  },
});

const sectionHeaderStyles = StyleSheet.create({
  layout: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
});

const sectionTitleStyles = StyleSheet.create({
  layout: {
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.semibold,
    fontSize: FontSize.xl,
  },
});

const sectionContentStyles = StyleSheet.create({
  layout: {
    gap: 10,
  },
});

export { Section, SectionHeader, SectionTitle, SectionContent };
