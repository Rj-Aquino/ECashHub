import React from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  Section,
  SectionContent,
  SectionHeader,
  SectionTitle,
} from "@/components/ui/Section";
import {
  FontSize,
  FontWeight,
  Primary,
  TailwindColors,
  TextColors,
} from "@/constants/tokens";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Maximize,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Transaction } from "../hooks/useHomeData";
import { formatCurrency } from "@/utils/formatCurrency";

// ============================================================
// RecentTransactions
// ============================================================

interface RecentTransactionsProps {
  transactions: Transaction[];
  onActionPress?: () => void;
  hideHeader?: boolean;
}

export default function RecentTransactions({
  transactions,
  onActionPress,
  hideHeader = false,
}: RecentTransactionsProps) {
  const sortedTransactions = React.useMemo(() => {
    return [...transactions].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // newest first
    });
  }, [transactions]);

  return (
    <Section>
      {!hideHeader && (
        <SectionHeader>
          <SectionTitle>Recent</SectionTitle>
          <Pressable style={styles.link} onPress={onActionPress}>
            <Text style={styles.linkText}>See all</Text>
            <ArrowUpRight size={16} color={Primary.default} />
          </Pressable>
        </SectionHeader>
      )}
      <SectionContent>
        {sortedTransactions.map((tx) => {
          const isNegative = tx.amount < 0;
          const typeColor = isNegative ? TailwindColors.red.DEFAULT : TailwindColors.green.DEFAULT;
          const avatarColor = isNegative
            ? { bg: TailwindColors.red[20], border: TailwindColors.red[50] }
            : { bg: TailwindColors.green[20], border: TailwindColors.green[50] };

          return (
            <Card style={styles.card} key={tx.id}>
              {/* Avatar */}
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: avatarColor.bg,
                    borderColor: avatarColor.border,
                  },
                ]}>
                <Text style={[styles.initialName, { color: typeColor }]}>
                  {tx.name
                    .split(" ")
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")}
                </Text>
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text style={[styles.text, styles.name]}>{tx.name}</Text>

                <View style={styles.typeDate}>
                  <Badge
                    variant={tx.type === "Cash In" ? "success" : "danger"}
                    title={tx.type}
                    style={{ flexDirection: "row-reverse" }}>
                    {tx.type === "Cash In" ? (
                      <ArrowDownLeft size={12} color={typeColor} />
                    ) : (
                      <ArrowUpRight size={12} color={typeColor} />
                    )}
                  </Badge>
                  <Text style={styles.dateTime}>
                    {new Date(tx.createdAt).toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </Text>
                </View>
              </View>

              {/* Amount */}
              <View style={styles.amountContainer}>
                <Text style={[styles.amount, { color: typeColor }]}>
                  {formatCurrency(tx.amount)}
                </Text>
                <Text style={[styles.text, styles.fee]}>Fee: ₱{tx.fee}</Text>
              </View>
            </Card>
          );
        })}
      </SectionContent>
    </Section>
  );
}
const styles = StyleSheet.create({
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  linkText: {
    color: Primary.default,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  card: {
    flexDirection: "row",
  },
  avatar: {
    height: 44,
    width: 44,

    borderRadius: 16,
    borderWidth: 1,

    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    gap: 4,
    position: "relative",
    alignSelf: "flex-start",
    marginRight: "auto",
  },
  text: {
    color: TextColors.primary.DEFAULT,
  },
  initialName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    textTransform: "uppercase",
  },
  name: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  typeDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateTime: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
  },
  amountContainer: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  fee: {
    color: TextColors.primary[50],
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
});
