import { useState, useCallback } from 'react';
import useTransactionsData, { DetailedTransaction } from '@/app/(tabs)/transaction/hooks/useTransactionsData';

export type MatchStatus = 'WAITING' | 'MATCH' | 'MISMATCH' | 'INVALID';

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
    // Priority order: ECashHub internal > GCash 13-digit > Maya/generic alpha-num

    // ECashHub internal format: TXN-00012345ABC
    const ecashRefRegex = /(TXN-\d{8}[A-Z]{3})/i;

    // GCash Reference: exactly 13 digits, optionally spaced as 4-3-6
    const gcashRefRegex = /(?:ref(?:erence)?(?:\s*no\.?)?)\s*:?\s*(\d{4}\s*\d{3}\s*\d{6}|\d{13})/i;

    // Maya / generic alphanumeric: must be prefixed by a ref label to avoid false matches
    const genericRefRegex = /(?:ref(?:erence)?(?:\s*no\.?))\s*:?\s*([A-Z0-9]{8,15})/i;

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
    // Strictly requires ₱ or PHP prefix to avoid false matches on "P" in plain words
    const amountRegex = /(?:₱|PHP)\s*([\d,]+(?:\.\d{2})?)/i;
    let extractedAmount: number | null = null;
    const amountMatch = rawText.match(amountRegex);
    if (amountMatch) {
      const cleanedAmount = amountMatch[1].replace(/,/g, '');
      extractedAmount = parseFloat(cleanedAmount);
    }

    // If nothing detected at all, mark as INVALID (text was found but unreadable as a receipt)
    if (!extractedRef && !extractedAmount) {
      setOcrData(prev => ({
        ...prev,
        rawText,
        matchStatus: 'INVALID',
      }));
      return;
    }

    // 3. Match against database transactions
    let matchedTransaction: DetailedTransaction | null = null;
    let matchStatus: MatchStatus = 'WAITING';

    if (extractedRef) {
      // Primary: match by reference number (most reliable)
      matchedTransaction = transactions.find(
        tx => tx.refNo.toUpperCase() === extractedRef?.toUpperCase()
      ) || null;

      if (matchedTransaction) {
        if (extractedAmount !== null) {
          const txAmountAbs = Math.abs(matchedTransaction.amount);
          // Allow minor rounding tolerance
          matchStatus = Math.abs(txAmountAbs - extractedAmount) < 0.1 ? 'MATCH' : 'MISMATCH';
        } else {
          // Ref matched but no amount on receipt — treat as match
          matchStatus = 'MATCH';
        }
      } else {
        // Ref not found in records
        matchStatus = 'MISMATCH';
      }
    } else if (extractedAmount !== null) {
      // Fallback: match by amount only — always return the FIRST (most recent) match.
      // Multiple transactions can share the same amount, so we pick one and show it.
      const matchingTxList = transactions.filter(
        tx => Math.abs(tx.amount) === extractedAmount
      );

      if (matchingTxList.length >= 1) {
        // Return the most recent single match
        matchedTransaction = matchingTxList[0];
        matchStatus = 'MATCH';
      } else {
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
      // 'invalid' — a ref that exists in no records, with a valid ₱ amount
      const simulatedRawText = `
        Unrecognized bill receipt
        Reference No. TXN-99999999ZZZ
        Total Paid: ₱9,999.00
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
