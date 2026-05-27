import {
  Section,
  SectionContent,
  SectionHeader,
  SectionTitle,
} from "@/components/ui/Section";
import {
  BgColors,
  FontSize,
  FontWeight,
  Space,
  TailwindColors,
  TextColors,
} from "@/constants/tokens";
import { formatCurrency } from "@/utils/formatCurrency";
import { CreditCard, Gauge, HandCoins } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

interface WeekSummaryRowProps {
  fees: number;
  transactions: number;
  avgPerDay: number;
}

export default function ThisWeek({
  fees,
  transactions,
  avgPerDay,
}: WeekSummaryRowProps) {
  return (
    <Section>
      <SectionHeader>
        <SectionTitle>This Week</SectionTitle>
        <Text style={styles.date}>May 18 - 24</Text>
      </SectionHeader>
      <SectionContent>
        <View style={styles.statRow}>
          {/* Fees */}
          <View style={styles.statCard}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <View
                style={[
                  styles.icon,
                  { backgroundColor: TailwindColors.amber[20] },
                ]}>
                <HandCoins size={24} color={TailwindColors.amber.DEFAULT} />
              </View>
            </View>

            <Text style={styles.statLabel}>Fees</Text>
            <Text style={styles.statValue}>{formatCurrency(fees)}</Text>
          </View>

          {/* Transaction */}
          <View style={styles.statCard}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <View
                style={[
                  styles.icon,
                  { backgroundColor: TailwindColors.blue[20] },
                ]}>
                <CreditCard size={24} color={TailwindColors.blue.DEFAULT} />
              </View>
            </View>
            tail
            <Text style={styles.statLabel}>Transaction</Text>
            <Text style={styles.statValue}>{transactions}</Text>
          </View>

          {/* Avg/Day */}
          <View style={styles.statCard}>
            <View style={styles.iconContainer}>
              <View style={styles.before} />
              <View style={styles.after} />
              <View
                style={[
                  styles.icon,
                  { backgroundColor: TailwindColors.tail[20] },
                ]}>
                <Gauge size={24} color={TailwindColors.tail.DEFAULT} />
              </View>
            </View>

            <Text style={styles.statLabel}>Avg/Day</Text>
            <Text style={styles.statValue}>{formatCurrency(avgPerDay)}</Text>
          </View>
        </View>
      </SectionContent>
    </Section>
  );
}

const styles = StyleSheet.create({
  date: {
    color: TextColors.primary[50],
    fontSize: FontSize.sm,
  },
  statRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#0E1224",
    padding: 16,
    borderRadius: 16,
    gap: 4,
  },
  iconContainer: {
    backgroundColor: BgColors.primary,
    width: 40,
    height: 40,
    position: "absolute",
    right: 0,
    borderBottomLeftRadius: 12,
  },
  before: {
    height: 16,
    width: 16,

    backgroundColor: "#0E1224",
    position: "absolute",
    left: -12,
    top: -4,
    borderTopRightRadius: 100,

    borderColor: BgColors.primary,
    borderRightWidth: 4,
    borderTopWidth: 4,
  },
  after: {
    height: 16,
    width: 16,

    backgroundColor: "#0E1224",
    position: "absolute",
    bottom: -12,
    right: -4,

    borderColor: BgColors.primary,
    borderTopRightRadius: 100,
    borderRightWidth: 4,
    borderTopWidth: 4,
  },
  icon: {
    position: "absolute",
    right: 0,
    height: 36,
    width: 36,
    borderRadius: 10,

    justifyContent: "center",
    alignItems: "center",
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: TextColors.primary[50],
    marginBottom: Space.sm,
  },
  statValue: {
    fontSize: FontSize.base,
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.bold,
  },
});
