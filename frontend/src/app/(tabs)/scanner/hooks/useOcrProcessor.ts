import { useState, useCallback } from 'react';
import useTransactionsData, { DetailedTransaction } from '@/app/(tabs)/transaction/hooks/useTransactionsData';

export type MatchStatus = 'WAITING' | 'MATCH' | 'MISMATCH' | 'INVALID';

export interface OcrProcessedData {
  extractedRef: string | null;
  extractedAmount: number | null;
  matchedTransaction: DetailedTransaction | null;
  matchStatus: MatchStatus;
  rawText: string;
  errorMessage: string | null;
}

export function useOcrProcessor() {
  const { data: transactions, loading: loadingTransactions, refetch: refetchTransactions } = useTransactionsData();
  const [ocrData, setOcrData] = useState<OcrProcessedData>({
    extractedRef: null,
    extractedAmount: null,
    matchedTransaction: null,
    matchStatus: 'WAITING',
    rawText: '',
    errorMessage: null,
  });

  // Reset the scanner state
  const resetScanner = useCallback(() => {
    setOcrData({
      extractedRef: null,
      extractedAmount: null,
      matchedTransaction: null,
      matchStatus: 'WAITING',
      rawText: '',
      errorMessage: null,
    });
  }, []);

  // Main processing logic
  const processOcrText = useCallback((rawText: string) => {
    if (!rawText || loadingTransactions) return;

    // 1. Parse Reference Number
    // Priority order: ECashHub internal > GCash 13-digit > Maya/generic alpha-num

    // 1. Parse ALL potential Reference Numbers from the text
    const refCandidates: string[] = [];

    // A. ECashHub internal format: TXN-00012345ABC
    const ecashRefRegex = /(TXN-\d{8}[A-Z]{3})/gi;
    let matchEcash;
    while ((matchEcash = ecashRefRegex.exec(rawText)) !== null) {
      if (!refCandidates.includes(matchEcash[1].toUpperCase())) {
        refCandidates.push(matchEcash[1].toUpperCase());
      }
    }

    // B. Labeled Reference Numbers (e.g. "Ref No 12345678")
    const genericRefRegex = /(?:ref|txn|transaction|trans|confirmation|id)\s*[:.-]?\s*(?:no\.?)?\s*[:.-]?\s*([A-Z0-9]{8,16})(?=[^\w]|$)/gi;
    let matchGeneric;
    while ((matchGeneric = genericRefRegex.exec(rawText)) !== null) {
      if (!refCandidates.includes(matchGeneric[1].toUpperCase())) {
        refCandidates.push(matchGeneric[1].toUpperCase());
      }
    }

    // C. GCash Reference (Fallback): exactly 13 digits without a label
    const digitCandidateRegex = /[0-9\s.-]{10,25}/g;
    const digitMatches = rawText.match(digitCandidateRegex) || [];
    for (const candidate of digitMatches) {
      const cleaned = candidate.replace(/[^0-9]/g, '');
      if (cleaned.length === 13 && !refCandidates.includes(cleaned)) {
        refCandidates.push(cleaned);
      }
    }

    // D. Ultimate Fallback: Any standalone 8 to 16 digit/letter string that is NOT a phone number
    const fallbackRegex = /(?:^|\s|[:.-])([A-Z0-9]{8,16})(?=$|\s|[:.-])/gi;
    let fallbackMatch;
    while ((fallbackMatch = fallbackRegex.exec(rawText)) !== null) {
      const candidate = fallbackMatch[1].toUpperCase();
      // Skip phone numbers
      if (!(candidate.length === 11 && candidate.startsWith('09'))) {
        if (!refCandidates.includes(candidate)) {
          refCandidates.push(candidate);
        }
      }
    }

    // 2. Parse Amount
    // Extract all candidate amounts from the text to maximize matching odds
    const amountCandidates: number[] = [];

    // Pattern A: Any number with a decimal point and 2 decimal digits (e.g., 1,500.00 or 1500.00)
    // We avoid \b because "PHP8,000.00" has no word boundary between P and 8!
    const decimalAmountRegex = /(?:^|[^\d.])(\d{1,3}(?:,\d{3})*\.\d{2})(?=[^\d.]|$)/g;
    let matchA;
    while ((matchA = decimalAmountRegex.exec(rawText)) !== null) {
      const val = parseFloat(matchA[1].replace(/,/g, ''));
      if (!isNaN(val) && val > 0 && !amountCandidates.includes(val)) {
        amountCandidates.push(val);
      }
    }

    // Pattern B: Numbers prefixed with Peso/PHP currency symbols (with or without decimals)
    const currencyAmountRegex = /(?:₱|PHP|PhP|P)\s*[:.-]?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(?=[^\d.]|$)/gi;
    let matchArr;
    while ((matchArr = currencyAmountRegex.exec(rawText)) !== null) {
      const val = parseFloat(matchArr[1].replace(/,/g, ''));
      if (!isNaN(val) && val > 0 && !amountCandidates.includes(val)) {
        amountCandidates.push(val);
      }
    }

    // Pattern C: Numbers preceded by standard amount labels
    const labeledAmountRegex = /(?:amount|total|paid|cash-in|sent|received|value|fee)\s*(?:debited|credited)?\s*[:.-]?\s*(?:₱|PHP|PhP|P)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(?=[^\d.]|$)/gi;
    while ((matchArr = labeledAmountRegex.exec(rawText)) !== null) {
      const val = parseFloat(matchArr[1].replace(/,/g, ''));
      if (!isNaN(val) && val > 0 && !amountCandidates.includes(val)) {
        amountCandidates.push(val);
      }
    }

    // Determine the single "best" primary extractedAmount to display in the UI
    let extractedAmount: number | null = null;
    if (amountCandidates.length > 0) {
      const primaryRegex = /(?:₱|PHP|PhP|amount|total)\s*[:.-]?\s*(?:₱|PHP|PhP|P)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(?=[^\d.]|$)/i;
      const primaryMatch = rawText.match(primaryRegex);
      if (primaryMatch) {
        extractedAmount = parseFloat(primaryMatch[1].replace(/,/g, ''));
      } else {
        // Find the maximum candidate or the most logical one. We'll sort descending to get the largest valid amount.
        const sortedCandidates = [...amountCandidates].sort((a, b) => b - a);
        extractedAmount = sortedCandidates[0];
      }
    }

    // If nothing detected at all, mark as INVALID
    if (refCandidates.length === 0 && amountCandidates.length === 0) {
      setOcrData(prev => ({
        ...prev,
        rawText,
        extractedRef: null,
        extractedAmount: null,
        matchedTransaction: null,
        matchStatus: 'INVALID',
        errorMessage: 'We couldn\'t find a valid Reference Number or Transaction Amount in this receipt. Please ensure the receipt is flat, clearly readable, and fits within the camera frame.',
      }));
      return;
    }

    // 3. Match against database transactions
    let bestMatchedTx: DetailedTransaction | null = null;
    let bestExtractedRef: string | null = null;
    let bestExtractedAmount: number | null = extractedAmount;
    let matchStatus: MatchStatus = 'WAITING';
    let errorMessage: string | null = null;

    // Try to find a PERFECT match first (Ref No AND Amount matches)
    for (const ref of refCandidates) {
      const tx = transactions.find(t => t.refNo.toUpperCase() === ref) || null;
      if (tx) {
        const txAmountAbs = Math.abs(tx.amount);
        const hasAmountMatch = amountCandidates.some(c => Math.abs(txAmountAbs - c) < 0.1) ||
          (extractedAmount !== null && Math.abs(txAmountAbs - extractedAmount) < 0.1);

        if (hasAmountMatch) {
          bestMatchedTx = tx;
          bestExtractedRef = ref;
          bestExtractedAmount = txAmountAbs; // sync amount
          matchStatus = 'MATCH';
          break; // Stop! We found a perfect match!
        }
      }
    }

    // If no perfect match, just use the first Ref No found and report mismatch
    if (matchStatus !== 'MATCH' && refCandidates.length > 0) {
      bestExtractedRef = refCandidates[0];
      bestMatchedTx = transactions.find(t => t.refNo.toUpperCase() === bestExtractedRef) || null;
      
      if (bestMatchedTx) {
        matchStatus = 'MISMATCH';
        const txAmountAbs = Math.abs(bestMatchedTx.amount);
        const scannedList = amountCandidates.map(c => `₱${c.toFixed(2)}`).join(', ');
        errorMessage = `Reference number matches customer "${bestMatchedTx.name}", but the amount on the receipt does not match. Scanned amounts: ${scannedList || 'None'}, expected: ₱${txAmountAbs.toFixed(2)}.`;
      } else {
        matchStatus = 'MISMATCH';
        errorMessage = `Reference No. "${bestExtractedRef}" was scanned successfully but does not match any transaction in your database. Please make sure the SMS notification has been received.`;
      }
    } else if (matchStatus !== 'MATCH' && refCandidates.length === 0 && amountCandidates.length > 0) {
      // If we couldn't find an ID, we MUST NOT match by amount only.
      matchStatus = 'MISMATCH';
      errorMessage = `No reference number was detected in the receipt. We cannot securely verify this transaction using only the amount (₱${extractedAmount?.toFixed(2)}). Please ensure the reference number is clearly visible.`;
    }

    setOcrData({
      extractedRef: bestExtractedRef,
      extractedAmount: bestExtractedAmount,
      matchedTransaction: bestMatchedTx,
      matchStatus,
      rawText,
      errorMessage,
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
    refetchTransactions,
  };
}
