import { useState, useEffect, useCallback } from 'react';
import { Platform, NativeModules, NativeEventEmitter, PermissionsAndroid } from 'react-native';

// Bind the native SMS listener module and create an event emitter from it.
// This ensures addListener/removeListeners lifecycle is properly bridged to
// the Kotlin BroadcastReceiver, which controls when it starts/stops intercepting SMS.
const { SmsListener } = NativeModules;
const smsEventEmitter = Platform.OS === 'android' && SmsListener
  ? new NativeEventEmitter(SmsListener)
  : null;
import { api, FeeRule } from '@/services/api';
import useTransactionsData from './useTransactionsData';

export interface SmsParsedRecord {
  name: string;
  type: 'Cash In' | 'Cash Out';
  amount: number;
  refNo: string;
  sms_timestamp: string;
  transaction_status: 'PENDING';
}

interface UseSmsListenerProps {
  onTransactionRecorded?: () => void;
}

export default function useSmsListener({ onTransactionRecorded }: UseSmsListenerProps = {}) {
  const { data: existingTransactions, loading: loadingTransactions } = useTransactionsData();
  const [feeRules, setFeeRules] = useState<FeeRule[]>([]);
  const [permissionsGranted, setPermissionsGranted] = useState<boolean>(false);
  const [lastAutoRecordedTx, setLastAutoRecordedTx] = useState<any>(null);

  // 1. Request SMS Permissions dynamically on Android
  const requestSmsPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      setPermissionsGranted(true);
      return true;
    }

    try {
      console.log('[useSmsListener] Requesting SMS system permissions...');
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
        PermissionsAndroid.PERMISSIONS.READ_SMS,
      ]);

      const isGranted =
        granted[PermissionsAndroid.PERMISSIONS.RECEIVE_SMS] === PermissionsAndroid.RESULTS.GRANTED &&
        granted[PermissionsAndroid.PERMISSIONS.READ_SMS] === PermissionsAndroid.RESULTS.GRANTED;

      setPermissionsGranted(isGranted);
      console.log('[useSmsListener] SMS system permissions status:', isGranted ? 'GRANTED' : 'DENIED');
      return isGranted;
    } catch (err) {
      console.error('[useSmsListener] Failed to request SMS permissions:', err);
      setPermissionsGranted(false);
      return false;
    }
  }, []);

  // 2. Main parsing function to extract GCash transaction metadata
  const parseGcashSms = useCallback((message: string): SmsParsedRecord | null => {
    const cleanMsg = message.replace(/\s+/g, ' ').trim();

    // REGEX PATTERN 1: Send money format
    const sendRegex = /You have sent (?:PHP|Php|php)?\s*([\d,]+\.\d{2})(?: GCash)? to ([A-Za-z\s]+) \d{11} on (\d{2}\/\d{2}\/\d{4} \d{2}:\d{2} [AP]M).*?Ref\s*No\s*(\d+)/i;

    // REGEX PATTERN 2: Receive money format
    const receiveRegex = /You have received (?:PHP|Php|php)?\s*([\d,]+\.\d{2})(?: GCash)? from ([A-Za-z\s]+) \d{11} on (\d{2}\/\d{2}\/\d{4} \d{2}:\d{2} [AP]M).*?Ref\s*No\s*(\d+)/i;

    // REGEX PATTERN 3: Standard Cash-In format
    // E.g., "Your GCash Cash In of PHP500.00 on 05/27/2025 11:48 AM was successful. ... Ref No 1234567893."
    const cashInRegex = /Your GCash Cash In of (?:PHP|Php|php)?\s*([\d,]+\.\d{2}) on (\d{2}\/\d{2}\/\d{4} \d{2}:\d{2} [AP]M) was successful.*?Ref\s*No\s*(\d+)/i;

    // REGEX PATTERN 4: Standard Cash-Out format
    // E.g., "Your GCash Cash Out of PHP200.00 on 05/27/2025 01:05 PM was successful. ... Ref No 1234567894."
    const cashOutRegex = /Your GCash Cash Out of (?:PHP|Php|php)?\s*([\d,]+\.\d{2}) on (\d{2}\/\d{2}\/\d{4} \d{2}:\d{2} [AP]M) was successful.*?Ref\s*No\s*(\d+)/i;

    // Evaluate Send Money (Cash Out)
    let match = cleanMsg.match(sendRegex);
    if (match) {
      console.log('[useSmsListener] Parsing Match: Send Money.');
      return {
        name: match[2].trim(),
        type: 'Cash Out',
        amount: parseFloat(match[1].replace(/,/g, '')),
        refNo: match[4],
        sms_timestamp: match[3],
        transaction_status: 'PENDING',
      };
    }

    // Evaluate Receive Money (Cash In)
    match = cleanMsg.match(receiveRegex);
    if (match) {
      console.log('[useSmsListener] Parsing Match: Receive Money.');
      return {
        name: match[2].trim(),
        type: 'Cash In',
        amount: parseFloat(match[1].replace(/,/g, '')),
        refNo: match[4],
        sms_timestamp: match[3],
        transaction_status: 'PENDING',
      };
    }

    // Evaluate Cash In
    match = cleanMsg.match(cashInRegex);
    if (match) {
      console.log('[useSmsListener] Parsing Match: Cash In.');
      return {
        name: 'GCash Cash In',
        type: 'Cash In',
        amount: parseFloat(match[1].replace(/,/g, '')),
        refNo: match[3],
        sms_timestamp: match[2],
        transaction_status: 'PENDING',
      };
    }

    // Evaluate Cash Out
    match = cleanMsg.match(cashOutRegex);
    if (match) {
      console.log('[useSmsListener] Parsing Match: Cash Out.');
      return {
        name: 'GCash Cash Out',
        type: 'Cash Out',
        amount: parseFloat(match[1].replace(/,/g, '')),
        refNo: match[3],
        sms_timestamp: match[2],
        transaction_status: 'PENDING',
      };
    }

    console.log('[useSmsListener] SMS does not match any known GCash receipt formats.');
    return null;
  }, []);

  // 3. Process the raw incoming SMS event
  const processIncomingSms = useCallback(async (sender: string, message: string, timestamp: number) => {
    // A. Perform GCash sender check (Sender contains "GCash" or sender number is 2882)
    const isGcashSender = sender.toUpperCase().includes('GCASH') || sender.includes('2882');
    if (!isGcashSender) {
      console.log(`[useSmsListener] SMS skipped: sender '${sender}' is not a recognized GCash address.`);
      return;
    }

    // B. Check message keywords for early exit
    const hasKeywords = ['You have sent', 'You have received', 'Cash In', 'Cash Out'].some(keyword =>
      message.toLowerCase().includes(keyword.toLowerCase())
    );
    if (!hasKeywords) {
      console.log('[useSmsListener] SMS skipped: message does not contain GCash transaction keywords.');
      return;
    }

    // C. Parse content
    const parsedData = parseGcashSms(message);
    if (!parsedData) return;

    // Override SMS timestamp with the event timestamp for accurate sorting
    parsedData.sms_timestamp = new Date(timestamp).toISOString();

    // Compute fee based on amount using fetched fee rules
    let computedFee = 0;
    for (const rule of feeRules) {
      if (
        parsedData.amount >= rule.minAmount &&
        (rule.maxAmount === null || parsedData.amount <= rule.maxAmount)
      ) {
        computedFee = rule.fee;
        break;
      }
    }

    // D. Duplicate check against existing transaction list
    if (loadingTransactions) {
      console.warn('[useSmsListener] Transactions loading, postponing write to prevent duplicates.');
      return;
    }

    const isDuplicate = existingTransactions.some(
      tx => tx.refNo.toUpperCase() === parsedData.refNo.toUpperCase()
    );

    if (isDuplicate) {
      console.log(`[useSmsListener] Duplicate transaction detected. Reference number: ${parsedData.refNo}. Skipping.`);
      return;
    }

    // E. Save to the transaction database
    try {
      console.log(`[useSmsListener] Attempting to auto-record new transaction. Ref: ${parsedData.refNo}...`);
      const savedTx = await api.addTransaction({
        name: parsedData.name,
        type: parsedData.type,
        amount: parsedData.amount,
        fee: computedFee,
        refNo: parsedData.refNo,
        sms_timestamp: parsedData.sms_timestamp,
        transaction_status: parsedData.transaction_status,
      });

      console.log('[useSmsListener] Successfully auto-recorded new transaction:', savedTx.refNo);
      setLastAutoRecordedTx(savedTx);

      // Trigger real-time callback update
      if (onTransactionRecorded) {
        onTransactionRecorded();
      }
    } catch (err) {
      console.error('[useSmsListener] Failed to persist auto-recorded transaction:', err);
    }
  }, [existingTransactions, loadingTransactions, parseGcashSms, onTransactionRecorded, feeRules]);

  // 4. Set up the Android SMS receiver event listener hook subscription
  // 4. Set up the Android SMS receiver event listener hook subscription
  useEffect(() => {
    // Request permission once on setup
    requestSmsPermissions();

    // Note: Fee rules are fetched in a separate effect to avoid repeated calls.

    if (Platform.OS !== 'android') {
      console.log('[useSmsListener] SMS Auto-Recording is active only on Android devices.');
      return;
    }

    if (!smsEventEmitter) {
      console.warn('[useSmsListener] SmsListener native module not found. Is the native build up to date?');
      return;
    }

    console.log('[useSmsListener] Registering native SMS listener subscription...');
    const smsSubscription = smsEventEmitter.addListener(
      'onSMSReceived',
      (event: { sender: string; message: string; timestamp: number }) => {
        console.log('[useSmsListener] Intercepted raw SMS event in React Native.');
        processIncomingSms(event.sender, event.message, event.timestamp);
      }
    );

    return () => {
      console.log('[useSmsListener] Unsubscribing native SMS listener...');
      smsSubscription.remove();
    };
  }, [requestSmsPermissions, processIncomingSms]);

  // 5. Fetch fee rules once on component mount
  useEffect(() => {
    api.getFeeRules()
      .then(setFeeRules)
      .catch((err) => console.error('[useSmsListener] Failed to fetch fee rules:', err));
  }, []);

  return {
    permissionsGranted,
    lastAutoRecordedTx,
    requestSmsPermissions,
    forceParseTestSms: processIncomingSms, // Useful helper to test parser logic directly from UI components
  };
}
