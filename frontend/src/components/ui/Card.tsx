import {
  BgColors,
  CardColor,
  FontSize,
  FontWeight,
  TextColors,
} from "@/constants/tokens";
import React from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewProps,
  ViewStyle,
} from "react-native";

type CardHeaderProps = ViewProps & {
  orientation?: "horizontal" | "vertical";
};

type CardProps = React.ComponentProps<typeof Pressable> & {
  style?: StyleProp<ViewStyle>;
  pressable?: boolean;
};

function Card({ style, pressable = false, ...props }: CardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.layout,
        style,
        pressable && {
          transform: [{ scale: pressed ? 0.97 : 1 }],
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      {...props}
    />
  );
}

function CardHeader({
  orientation = "horizontal",
  style,
  ...props
}: CardHeaderProps) {
  return (
    <View
      style={[
        cardHeaderStyles.layout,
        orientation === "horizontal"
          ? cardHeaderStyles.horizontal
          : cardHeaderStyles.vertical,
        style,
      ]}
      {...props}
    />
  );
}

function CardTitle({
  style,
  ...props
}: React.ComponentProps<typeof Text> & React.RefAttributes<Text>) {
  return <Text style={[cardTitleStyles.layout, style]} {...props} />;
}

function CardContent({
  style,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View style={[cardContentStyles.layout, style]} {...props} />;
}

const styles = StyleSheet.create({
  layout: {
    backgroundColor: CardColor.background,
    borderColor: CardColor.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    gap: 12,
  },
});

const cardHeaderStyles = StyleSheet.create({
  layout: {
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 24,
  },
  horizontal: {
    flexDirection: "row",
  },
  vertical: {
    justifyContent: "flex-start",
    flexDirection: "column",
  },
});

const cardTitleStyles = StyleSheet.create({
  layout: {
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.bold,
    fontSize: FontSize.xl,
  },
});

const cardContentStyles = StyleSheet.create({
  layout: {
    gap: 16,
  },
});
export { Card, CardHeader, CardTitle, CardContent };
