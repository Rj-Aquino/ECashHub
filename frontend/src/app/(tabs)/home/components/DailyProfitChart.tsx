import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect, Text as SvgText } from "react-native-svg";

import GlassCard from "@/components/ui/GlassCard";
import {
  TextColors,
  ChartColors,
  FontSize,
  FontWeight,
  Space,
  CardColor,
  Primary,
} from "@/constants/tokens";

// ============================================================
// DailyProfitChart
// ============================================================

interface DailyProfitChartProps {
  data: number[];
}

const DAYS = ["M", "T", "W", "TH", "F", "S", "S"];

export default function DailyProfitChart({ data }: DailyProfitChartProps) {
  // Chart dimensions
  const chartHeight = 120;
  const barWidth = 32;
  const barSpacing = 12;
  const totalWidth = DAYS.length * barWidth + (DAYS.length - 1) * barSpacing;

  // Calculate max value for scaling (avoid division by zero)
  const maxValue = Math.max(...data, 1);

  return (
    <View style={styles.container}>
      <GlassCard variant="default" style={styles.glassCard}>
        <Text style={styles.title}>Daily Profit</Text>

        <View style={styles.chartContainer}>
          <Svg
            height={chartHeight + 24}
            width="100%"
            viewBox={`0 0 ${totalWidth} ${chartHeight + 24}`}>
            {data.map((value, index) => {
              // Calculate bar height relative to max value
              const heightRatio = value / maxValue;
              // Minimum height of 4px so zero values are still slightly visible
              const barHeight = Math.max(heightRatio * chartHeight, 4);
              const xPos = index * (barWidth + barSpacing);
              const yPos = chartHeight - barHeight;

              return (
                <React.Fragment key={index}>
                  {/* Bar */}
                  <Rect
                    x={xPos}
                    y={yPos}
                    width={barWidth}
                    height={barHeight}
                    fill={Primary.default}
                    rx={16} // Rounded corners
                  />
                  {/* Day Label */}
                  <SvgText
                    x={xPos + barWidth / 2}
                    y={chartHeight + 16}
                    fill={TextColors.primary.DEFAULT}
                    fontSize={FontSize.chartLabel}
                    fontFamily="Bungee"
                    textAnchor="middle">
                    {DAYS[index]}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Space.lg,
    marginTop: 10,
  },
  glassCard: {
    backgroundColor: CardColor.background,
    borderColor: CardColor.border,
    borderRadius: 24,
  },
  title: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: TextColors.primary.DEFAULT,
    marginBottom: Space.md,
  },
  chartContainer: {
    alignItems: "center",
    width: "100%",
  },
});
