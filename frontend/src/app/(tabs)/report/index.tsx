import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator, DeviceEventEmitter } from "react-native";
import { useRouter } from "expo-router";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import AppBaseLayout from "@/components/layout/AppBaseLayout";
import TimeframeToggle from "./components/TimeframeToggle";
import ProfitSummaryCard from "./components/ProfitSummaryCard";
import FeeBreakdownList from "./components/FeeBreakdownList";
import PaginationControls from "./components/PaginationControls";
import ExportButton from "./components/ExportButton";
import useReportData, { Timeframe } from "./hooks/useReportData";
import { api } from "@/services/api";
import { SMS_SIMULATED_EVENT } from "@/app/(tabs)/profile/components/dummy";

import {
  TextColors,
  AccentColors,
  BgColors,
  FontSize,
  Space,
} from "@/constants/tokens";

// ============================================================
// ReportsScreen
// ============================================================

const ITEMS_PER_PAGE = 5;

export default function ReportsScreen() {
  const [timeframe, setTimeframe] = useState<Timeframe>("DAILY");
  const [currentPage, setCurrentPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const router = useRouter();

  const { summary, breakdownData, loading } = useReportData(timeframe, refreshKey);

  // Reset to page 1 when timeframe changes
  useEffect(() => {
    setCurrentPage(1);
  }, [timeframe]);

  // Reload when a simulated SMS is fired from the Dummy component
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(SMS_SIMULATED_EVENT, () =>
      setRefreshKey((k) => k + 1)
    );
    return () => sub.remove();
  }, []);

  // Pagination logic
  const totalPages = Math.ceil(breakdownData.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return breakdownData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [breakdownData, currentPage]);

  const handleExport = async () => {
    if (!summary) return;

    try {
      setExporting(true);

      // Fetch the latest profile data for the accurate Store Name
      const profile = await api.getProfileData().catch(() => ({
        storeName: "John's E-Cash Hub",
        name: "Store Owner",
      }));

      const dateStr = new Date().toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      const formattedProfit = `₱${summary.profit.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
      const formattedTransactions = summary.transactions.toLocaleString("en-US");
      const formattedCashIn = `₱${summary.cashIn.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
      const formattedCashOut = `₱${summary.cashOut.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

      // Generate table rows
      const tableRows = breakdownData.map((item) => `
        <tr style="border-bottom: 1px solid #E2E8F0;">
          <td style="padding: 12px 16px; font-weight: 600; color: #1E293B;">
            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${item.color}; margin-right: 8px;"></span>
            ${item.range}
          </td>
          <td style="padding: 12px 16px; text-align: center; color: #475569;">${item.count}</td>
          <td style="padding: 12px 16px; text-align: right; font-weight: 600; color: #0F172A;">
            ₱${item.feeCollected.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
          </td>
          <td style="padding: 12px 16px; text-align: right; color: #0EA5E9; font-weight: bold;">
            ${item.percentage}%
          </td>
        </tr>
      `).join("");

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>ECashHub Business Report</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1E293B;
              background-color: #F8FAFC;
              margin: 0;
              padding: 40px;
            }
            .header-container {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 3px solid #0EA5E9;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: 800;
              color: #0F172A;
              letter-spacing: -0.5px;
            }
            .logo span {
              color: #0EA5E9;
            }
            .report-title {
              text-align: right;
            }
            .report-title h1 {
              margin: 0;
              font-size: 20px;
              color: #0EA5E9;
              letter-spacing: 1px;
            }
            .report-title p {
              margin: 5px 0 0 0;
              font-size: 12px;
              color: #64748B;
            }
            .meta-info {
              background: #FFFFFF;
              border: 1px solid #E2E8F0;
              border-radius: 12px;
              padding: 20px;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
            }
            .meta-item h3 {
              margin: 0 0 5px 0;
              font-size: 11px;
              text-transform: uppercase;
              color: #64748B;
              letter-spacing: 0.5px;
            }
            .meta-item p {
              margin: 0;
              font-size: 15px;
              font-weight: 700;
              color: #0F172A;
            }
            .grid {
              display: flex;
              gap: 16px;
              margin-bottom: 20px;
            }
            .card {
              flex: 1;
              background: #FFFFFF;
              border: 1px solid #E2E8F0;
              border-radius: 12px;
              padding: 20px;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
            }
            .card-title {
              font-size: 12px;
              font-weight: 600;
              color: #64748B;
              margin-bottom: 8px;
              text-transform: uppercase;
            }
            .card-value {
              font-size: 22px;
              font-weight: 800;
              color: #0F172A;
            }
            .card-profit {
              border-left: 5px solid #10B981;
            }
            .card-profit .card-value {
              color: #10B981;
            }
            .card-txns {
              border-left: 5px solid #3B82F6;
            }
            .card-txns .card-value {
              color: #3B82F6;
            }
            .table-container {
              background: #FFFFFF;
              border: 1px solid #E2E8F0;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
              margin-bottom: 40px;
            }
            .table-title {
              padding: 16px 20px;
              background: #F1F5F9;
              border-bottom: 1px solid #E2E8F0;
              font-size: 14px;
              font-weight: 700;
              color: #334155;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th {
              background: #F8FAFC;
              padding: 12px 16px;
              font-size: 11px;
              text-transform: uppercase;
              color: #64748B;
              font-weight: 700;
              letter-spacing: 0.5px;
              border-bottom: 2px solid #E2E8F0;
            }
            .footer-note {
              text-align: center;
              font-size: 11px;
              color: #94A3B8;
              margin-top: 50px;
              border-top: 1px solid #E2E8F0;
              padding-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div class="logo">ECash<span>Hub</span></div>
            <div class="report-title">
              <h1>BUSINESS REPORT</h1>
              <p>CONFIDENTIAL & PROPRIETARY</p>
            </div>
          </div>

          <div class="meta-info">
            <div class="meta-item">
              <h3>Store Name</h3>
              <p>${profile.storeName}</p>
            </div>
            <div class="meta-item" style="text-align: center;">
              <h3>Report Timeframe</h3>
              <p style="color: #0EA5E9; text-transform: uppercase;">${timeframe}</p>
            </div>
            <div class="meta-item" style="text-align: right;">
              <h3>Exported On</h3>
              <p>${dateStr}</p>
            </div>
          </div>

          <div class="grid">
            <div class="card card-profit">
              <div class="card-title">Total Profit</div>
              <div class="card-value">${formattedProfit}</div>
            </div>
            <div class="card card-txns">
              <div class="card-title">Transactions</div>
              <div class="card-value">${formattedTransactions}</div>
            </div>
          </div>

          <div class="grid">
            <div class="card" style="border-left: 5px solid #0EA5E9;">
              <div class="card-title">Total Cash In</div>
              <div class="card-value" style="color: #0EA5E9;">${formattedCashIn}</div>
            </div>
            <div class="card" style="border-left: 5px solid #EC4899;">
              <div class="card-title">Total Cash Out</div>
              <div class="card-value" style="color: #EC4899;">${formattedCashOut}</div>
            </div>
          </div>

          <div class="table-container">
            <div class="table-title">Digital Wallet Services Fees Breakdown</div>
            <table>
              <thead>
                <tr>
                  <th style="text-align: left; width: 40%;">Fee Tier Range</th>
                  <th style="text-align: center; width: 20%;">Txn Count</th>
                  <th style="text-align: right; width: 20%;">Fees Collected</th>
                  <th style="text-align: right; width: 20%;">Contribution %</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </div>

          <div class="footer-note">
            This PDF was automatically generated by the ECashHub Mobile Application. All values are calculated from registered digital transactions.
          </div>
        </body>
        </html>
      `;

      // Print to PDF file
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      console.log("[Export] PDF generated at:", uri);

      // Share/Save the PDF
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `ECashHub_${timeframe.toLowerCase()}_report`,
        UTI: "com.adobe.pdf",
      });
    } catch (err) {
      console.error("Failed to export PDF:", err);
      alert("Failed to export PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  if (loading || !summary) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={AccentColors.default} />
      </View>
    );
  }

  return (
    <AppBaseLayout
      title="Reports"
      description="Analyze your business performance"
      scrollable
      contentStyle={styles.contentStyle}>
      <TimeframeToggle
        options={["DAILY", "WEEKLY", "MONTHLY"]}
        selected={timeframe}
        onSelect={setTimeframe}
      />

      <ProfitSummaryCard summary={summary} timeframe={timeframe} />

      <FeeBreakdownList
        data={paginatedData}
        onPressItem={(item) => {
          router.push({
            pathname: "/(tabs)/transaction",
            params: {
              minAmount: item.minAmount,
              maxAmount: item.maxAmount ?? "",
            },
          });
        }}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
      />

      <View style={styles.footer}>
        <ExportButton
          onPress={handleExport}
          disabled={exporting}
          title={exporting ? "GENERATING PDF..." : "EXPORT FULL REPORT (.PDF)"}
        />
      </View>
    </AppBaseLayout>
  );
}

const styles = StyleSheet.create({
  contentStyle: {
    paddingTop: Space.sm,
    paddingBottom: Space["4xl"],
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: BgColors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionHeader: {
    marginBottom: Space.sm,
  },
  sectionLabel: {
    fontFamily: "Bungee",
    fontSize: FontSize.sectionHeader,
    color: TextColors.primary.DEFAULT,
  },
  footer: {
    marginTop: Space.lg,
    alignItems: "center",
  },
});