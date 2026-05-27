import { Card } from "@/components/ui/Card";
import { Section, SectionContent } from "@/components/ui/Section";
import {
  FontSize,
  FontWeight,
  TailwindColors,
  TextColors,
} from "@/constants/tokens";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  Award,
  CreditCard,
  Shield,
  Store,
  TrendingUp,
} from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

type ProfileInfo = {
  totalProfit: number;
  transactions: number;
  memberSince: string;
  storeName: string;
  smsPermission: string;
};

interface Props {
  data: ProfileInfo;
}

export default function CardSection({ data }: Props) {
  const permissionColor =
    data.smsPermission === "GRANTED"
      ? TailwindColors.green.DEFAULT
      : TailwindColors.red.DEFAULT;

  const formatNumber = (val: number) => val.toLocaleString("en-US");

  return (
    <Section>
      <SectionContent>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {/* Profit */}
          <Card style={{ flex: 1 }}>
            {/* Icon */}
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: TailwindColors.green[20] },
              ]}>
              <TrendingUp color={TailwindColors.green.DEFAULT} />
            </View>

            <View>
              {/* Title */}
              <Text style={styles.title}>Total Profit</Text>

              {/* Amount */}
              <Text
                style={[
                  styles.amount,
                  { color: TailwindColors.green.DEFAULT },
                ]}>
                {formatCurrency(data.totalProfit)}
              </Text>
            </View>
          </Card>

          {/* Transactions */}
          <Card style={{ flex: 1 }}>
            {/* Icon */}
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: TailwindColors.blue[20] },
              ]}>
              <CreditCard color={TailwindColors.blue.DEFAULT} />
            </View>

            <View>
              {/* Title */}
              <Text style={styles.title}>Transactions</Text>

              {/* Amount */}
              <Text
                style={[styles.amount, { color: TailwindColors.blue.DEFAULT }]}>
                {formatNumber(data.transactions)}
              </Text>
            </View>
          </Card>
        </View>

        <Card style={{ gap: 16 }}>
          {/* Member Date */}
          <View style={{ position: "relative", justifyContent: "center" }}>
            <Text style={[styles.title, { fontSize: FontSize.sm }]}>
              Member Since
            </Text>
            <Text style={styles.value}>{data.memberSince}</Text>
            <Award color={TailwindColors.green.DEFAULT} style={styles.icon} />
          </View>

          {/* Store Name */}
          <View style={{ position: "relative", justifyContent: "center" }}>
            <Text style={[styles.title, { fontSize: FontSize.sm }]}>
              Store Name
            </Text>
            <Text style={styles.value}>{data.storeName}</Text>
            <Store color={TailwindColors.blue.DEFAULT} style={styles.icon} />
          </View>

          {/* Permission */}
          <View style={{ position: "relative", justifyContent: "center" }}>
            <Text style={[styles.title, { fontSize: FontSize.sm }]}>
              Permission
            </Text>
            <Text style={[styles.value, { color: permissionColor }]}>
              {data.smsPermission}
            </Text>
            <Shield color={TailwindColors.green.DEFAULT} style={styles.icon} />
          </View>
        </Card>
      </SectionContent>
    </Section>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    height: 44,
    width: 44,
    borderRadius: 10,

    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: FontSize.xs,
    color: TextColors.primary[50],
  },
  amount: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  value: {
    fontSize: FontSize.base,
    color: TextColors.primary.DEFAULT,
    fontWeight: FontWeight.semibold,
  },
  icon: {
    position: "absolute",
    right: 0,
  },
});
