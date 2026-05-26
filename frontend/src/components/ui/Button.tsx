import {
  FontWeight,
  Primary,
  TailwindColors,
  TextColors,
} from "@/constants/tokens";
import React, { createContext, useContext } from "react";
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  View,
  ViewProps,
  ViewStyle,
} from "react-native";

type ButtonVariant = "default" | "outline" | "ghost";

type ButtonSize = "sm" | "md" | "lg";

type ButtonContextValue = {
  variant: ButtonVariant;
  size: ButtonSize;
};

const ButtonContext = createContext<ButtonContextValue>({
  variant: "default",
  size: "md",
});

type ButtonProps = PressableProps & {
  style?: StyleProp<ViewStyle>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
};

type ButtonTitleProps = TextProps;

type ButtonGroupProps = ViewProps & {
  orientation?: "horizontal" | "vertical";
};

function ButtonGroup({
  orientation = "horizontal",
  style,
  ...props
}: ButtonGroupProps) {
  return (
    <View
      style={[
        styles.buttonGroup,
        orientation === "horizontal" ? styles.horizontal : styles.vertical,
        style,
      ]}
      {...props}
    />
  );
}

function Button({
  style,
  variant = "default",
  size = "md",
  fullWidth = false,
  disabled = false,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonContext.Provider value={{ variant, size }}>
      <Pressable
        disabled={disabled}
        style={({ pressed }) => [
          styles.layout,

          variants[variant],

          sizes[size],

          fullWidth && styles.fullWidth,

          disabled && styles.disabled,

          pressed && !disabled && styles.pressed,

          style,
        ]}
        {...props}>
        {children}
      </Pressable>
    </ButtonContext.Provider>
  );
}

function ButtonTitle({ style, ...props }: ButtonTitleProps) {
  const { variant, size } = useContext(ButtonContext);

  return (
    <Text
      style={[
        titleStyles.base,

        titleVariants[variant],

        titleSizes[size],

        style,
      ]}
      {...props}
    />
  );
}

const variants = StyleSheet.create({
  default: {
    backgroundColor: Primary.default,
    borderWidth: 0,
  },

  outline: {
    backgroundColor: TailwindColors.blue[20],
    borderColor: Primary.default,
    borderWidth: 1,
  },

  ghost: {
    backgroundColor: "transparent",
    borderWidth: 0,
  },
});

const titleVariants = StyleSheet.create({
  default: {
    color: TextColors.primary.DEFAULT,
  },

  outline: {
    color: Primary.default,
  },

  ghost: {
    color: TextColors.primary.DEFAULT,
  },
});

const sizes = StyleSheet.create({
  sm: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
  },

  md: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
  },

  lg: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 22,
  },
});

const titleSizes = StyleSheet.create({
  sm: {
    fontSize: 14,
  },

  md: {
    fontSize: 16,
  },

  lg: {
    fontSize: 18,
  },
});

const styles = StyleSheet.create({
  layout: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },

  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.85,
  },

  disabled: {
    opacity: 0.5,
  },

  fullWidth: {
    flex: 1,
  },

  buttonGroup: {
    gap: 8,
  },

  horizontal: {
    flexDirection: "row",
  },

  vertical: {
    flexDirection: "column",
  },
});

const titleStyles = StyleSheet.create({
  base: {
    fontWeight: FontWeight.bold,
  },
});

export { ButtonGroup, Button, ButtonTitle };
