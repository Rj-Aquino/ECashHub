import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { FontSize, FontWeight, TailwindColors } from "@/constants/tokens";

type BadgeVariant = "default" | "success" | "danger";

type BadgeProps = React.ComponentProps<typeof View> & {
  variant?: BadgeVariant;
  title?: string;
};

export function Badge({
  style,
  variant = "default",
  title = "badge",
  children,
  ...props
}: BadgeProps) {
  return (
    <View style={[styles.layout, variantStyles[variant], style]} {...props}>
      <Text style={[styles.title, textVariantStyles[variant]]}>{title}</Text>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  layout: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },

  title: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
});

const variantStyles = StyleSheet.create({
  default: {
    backgroundColor: TailwindColors.blue[20],
  },

  success: {
    backgroundColor: TailwindColors.green[20],
  },

  danger: {
    backgroundColor: TailwindColors.red[20],
  },
});

const textVariantStyles = StyleSheet.create({
  default: {
    color: TailwindColors.blue.DEFAULT,
  },

  success: {
    color: TailwindColors.green.DEFAULT,
  },

  danger: {
    color: TailwindColors.red.DEFAULT,
  },
});
