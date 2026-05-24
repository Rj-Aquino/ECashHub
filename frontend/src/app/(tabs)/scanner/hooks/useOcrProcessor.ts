import { useState, useCallback, useMemo } from 'react';
import useTransactionsData, { DetailedTransaction } from '@/app/(tabs)/transaction/hooks/useTransactionsData';

export type MatchStatus = 'WAITING' | 'MATCH' | 'MISMATCH';

export interface OcrProcessedData {
  extractedRef: string | null;
  extractedAmount: number | null;
  matchedTransaction: DetailedTransaction | null;
  matchStatus: MatchStatus;
  rawText: string;
}

export function useOcrProcessor() {
  const { data: transactions, loading: loadingTransactions } = useTransactionsData();
  const [ocrData, setOcrData] = useState<OcrProcessedData>({
    extractedRef: null,
    extractedAmount: null,
    matchedTransaction: null,
    matchStatus: 'WAITING',
    rawText: '',
  });

  // Reset the scanner state
  const resetScanner = useCallback(() => {
    setOcrData({
      extractedRef: null,
      extractedAmount: null,
      matchedTransaction: null,
      matchStatus: 'WAITING',
      rawText: '',
    });
  }, []);

  // Main processing logic
  const processOcrText = useCallback((rawText: string) => {
    if (!rawText || loadingTransactions) return;

    // 1. Parse Reference Number
    // Pattern matches our ECashHub mock "TXN-00012345ABC"
    const ecashRefRegex = /(TXN-\d{8}[A-Z]{3})/i;
    // Generic GCash Reference: 13 digits (often grouped like 1234 567 890123 or consecutive)
    const gcashRefRegex = /(?:ref\s*no\.?|reference\s*no\.?|ref|reference)\s*:?\s*(\d{4}\s*\d{3}\s*\d{6}|\d{13})/i;
    // Generic Maya / standard alpha-numeric ref
    const genericRefRegex = /(?:ref\s*no\.?|ref|reference)\s*:?\s*([A-Z0-9-]{8,15})/i;

    let extractedRef: string | null = null;
    let match = rawText.match(ecashRefRegex);
    if (match) {
      extractedRef = match[1].toUpperCase();
    } else {
      match = rawText.match(gcashRefRegex);
      if (match) {
        extractedRef = match[1].replace(/\s+/g, ''); // Clean whitespace
      } else {
        match = rawText.match(genericRefRegex);
        if (match) {
          extractedRef = match[1].toUpperCase();
        }
      }
    }

    // 2. Parse Amount
    // Matches ₱, P, or PHP followed by decimal digits (with optional commas)
    // Examples: ₱ 12,400.00, PHP150, P 200.00
    const amountRegex = /(?:₱|PHP|P|PHP\s*|₱\s*|P\s*)\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/i;
    let extractedAmount: number | null = null;
    const amountMatch = rawText.match(amountRegex);
    if (amountMatch) {
      // Clean commas and convert to float
      const cleanedAmount = amountMatch[1].replace(/,/g, '');
      extractedAmount = parseFloat(cleanedAmount);
    }

    // If nothing detected, keep waiting
    if (!extractedRef && !extractedAmount) {
      setOcrData(prev => ({
        ...prev,
        rawText,
      }));
      return;
    }

    // 3. Find matching mock transaction
    let matchedTransaction: DetailedTransaction | null = null;
    let matchStatus: MatchStatus = 'WAITING';

    if (extractedRef) {
      // Try to find by Ref Number
      matchedTransaction = transactions.find(
        tx => tx.refNo.toUpperCase() === extractedRef?.toUpperCase()
      ) || null;

      if (matchedTransaction) {
        // If we also parsed an amount, check if it matches the transaction amount
        if (extractedAmount !== null) {
          const txAmountAbs = Math.abs(matchedTransaction.amount);
          // Allow minor rounding tolerance (e.g. 0.01)
          if (Math.abs(txAmountAbs - extractedAmount) < 0.1) {
            matchStatus = 'MATCH';
          } else {
            matchStatus = 'MISMATCH';
          }
        } else {
          // Found matching reference number, but amount not read yet - still count as a partial match or match
          matchStatus = 'MATCH';
        }
      } else {
        // Reference number exists but doesn't exist in our records
        matchStatus = 'MISMATCH';
      }
    } else if (extractedAmount !== null) {
      // No reference read yet, but we found an amount. Cross-reference with amounts
      const matchingTxList = transactions.filter(
        tx => Math.abs(tx.amount) === extractedAmount
      );
      
      if (matchingTxList.length === 1) {
        matchedTransaction = matchingTxList[0];
        matchStatus = 'MATCH';
      } else if (matchingTxList.length > 1) {
        // Multiple matches by amount, need Reference No to resolve
        matchStatus = 'WAITING';
      } else {
        // No transaction matches this amount
        matchStatus = 'MISMATCH';
      }
    }

    setOcrData({
      extractedRef,
      extractedAmount,
      matchedTransaction,
      matchStatus,
      rawText,
    });
  }, [transactions, loadingTransactions]);

  // Simulated Scan Trigger (perfect for Emulator / Demo testing!)
  const triggerSimulatedScan = useCallback((type: 'success' | 'mismatch' | 'invalid') => {
    if (loadingTransactions || transactions.length === 0) return;

    if (type === 'success') {
      const tx = transactions[0]; // Juan dela Cruz
      const simulatedRawText = `
        GCash Cash-In Success!
        Reference No. ${tx.refNo}
        Amount: ₱${Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        Date: May 18, 2026 8:24 AM
      `;
      processOcrText(simulatedRawText);
    } else if (type === 'mismatch') {
      const tx = transactions[0]; // Juan dela Cruz
      const simulatedRawText = `
        GCash Cash-In Success!
        Reference No. ${tx.refNo}
        Amount: ₱15,500.00
        Date: May 18, 2026 8:24 AM
      `;
      processOcrText(simulatedRawText);
    } else {
      const simulatedRawText = `
        Unrecognized bill receipt
        Ref. No: TXN-UNKNOWN-999
        Total Paid: P 9,999.00
      `;
      processOcrText(simulatedRawText);
    }
  }, [transactions, loadingTransactions, processOcrText]);

  return {
    ...ocrData,
    loadingTransactions,
    processOcrText,
    resetScanner,
    triggerSimulatedScan,
  };
}
