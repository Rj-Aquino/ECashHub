/**
 * ECashHub — Centralized Mock API Service
 * 
 * Exposes asynchronously simulated endpoints wrapping hardcoded and in-memory dynamic state.
 * Allows the React Native frontend pages to simulate authentic HTTP calls, mutations,
 * and data interactions before full backend integration.
 */

// ─── TYPES & INTERFACES ─────────────────────────────────────────────────── //

export type TransactionType = 'Cash In' | 'Cash Out';

export interface Transaction {
  id: string;
  name: string;
  type: TransactionType;
  time: string;
  amount: number;
  fee: number;
  hasSms: boolean;
}

export interface DetailedTransaction extends Transaction {
  date: string;
  refNo: string;
}

export interface HomeData {
  userName: string;
  todayProfit: number;
  cashIn: number;
  cashOut: number;
  transactionCount: number;
  weekStats: {
    fees: number;
    transactions: number;
    avgPerDay: number;
  };
  dailyProfits: number[]; // M, T, W, TH, F, S, S
  recentTransactions: Transaction[];
}

export type Timeframe = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface ReportSummary {
  profit: number;
  transactions: number;
  cashIn: number;
  cashOut: number;
}

export interface FeeBreakdown {
  id: string;
  range: string;
  minAmount: number;
  maxAmount: number | null;
  count: number;
  feeCollected: number;
  percentage: number;
  color: string;
}

export interface ProfileData {
  name: string;
  plan: string;
  totalProfit: number;
  transactions: number;
  memberSince: string;
  storeName: string;
  smsPermission: 'GRANTED' | 'DENIED';
}

export interface FeeRule {
  id: string;
  minAmount: number;
  maxAmount: number | null; // null represents "and above"
  fee: number;
}

// ─── UTILS ───────────────────────────────────────────────────────────────── //

// Helper to simulate a network delay
const delay = <T>(data: T, ms = 400): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
};

/*
 * Import mock data from JSON files. These files serve as the source of truth for the mock API.
 * We make shallow copies so that runtime mutations (e.g., adding a transaction) affect the in‑memory state
 * without mutating the imported JSON modules directly (which are read‑only).
 */
import userProfileSeed from '@/services/data/userProfile.json';
import feeRulesSeed from '@/services/data/feeRules.json';
import transactionsSeed from '@/services/data/transactions.json';
import reportSummariesSeed from '@/services/data/reportSummaries.json';
import usersSeed from '@/services/data/users.json';

// Mutable in‑memory copies of the seeded data
let userProfile: ProfileData = { ...userProfileSeed } as ProfileData;
let feeRules: FeeRule[] = [...feeRulesSeed];
let transactions: DetailedTransaction[] = [...transactionsSeed] as DetailedTransaction[];
const reportSummaries: Record<Timeframe, ReportSummary> = { ...reportSummariesSeed };

// User data for auth
type User = {
  mobileNumber: string;
  passwordHash: string;
};
let users: User[] = [...usersSeed];

// ─── INITIAL HARDCODED SEEDS ─────────────────────────────────────────────── //





// Seeding 15 fee breakdown items for rich layout and paging display
const mockColors = ['#10B981', '#06B6D4', '#F59E0B', '#EF4444', '#8B5CF6'];
const feeBreakdownList: FeeBreakdown[] = Array.from({ length: 15 }).map((_, i) => {
  let minAmount = 1;
  let maxAmount: number | null = 100;
  let range = '₱ 1 - ₱100';

  if (i >= 5 && i < 10) {
    minAmount = 101;
    maxAmount = 500;
    range = '₱ 101 - ₱500';
  } else if (i >= 10) {
    minAmount = 501;
    maxAmount = null;
    range = '₱ 500+';
  }

  return {
    id: `fb-${i}`,
    range,
    minAmount,
    maxAmount,
    count: 10 + i * 3,
    feeCollected: (10 + i * 3) * (i % 2 === 0 ? 5 : 10),
    percentage: Number((100 / 15).toFixed(1)),
    color: mockColors[i % mockColors.length],
  };
});

// ─── SERVICE ENDPOINTS ──────────────────────────────────────────────────── //

export const mockApi = {
  // ── Auth Endpoints ──
  login: async (mobileNumber: string, password: string): Promise<{ success: boolean; token: string }> => {
    console.log('[Mock API] Login request:', { mobileNumber });
    const found = users.find(u => u.mobileNumber === mobileNumber && u.passwordHash === password);
    if (!found) {
      throw new Error('Invalid credentials');
    }
    return delay({ success: true, token: 'mock-session-jwt-token-12345' });
  },

  sendOtp: async (mobileNumber: string): Promise<{ success: boolean }> => {
    console.log('[Mock API] Sending OTP code to:', mobileNumber);
    return delay({ success: true });
  },

  verifyOtp: async (mobileNumber: string, otpCode: string): Promise<{ success: boolean }> => {
    console.log('[Mock API] Verifying OTP code:', { mobileNumber, otpCode });
    return delay({ success: true });
  },

  changePassword: async (oldPass: string, newPass: string): Promise<{ success: boolean }> => {
    console.log('[Mock API] Changing password');
    return delay({ success: true });
  },

  // ── Profile Endpoints ──
  getProfileData: async (): Promise<ProfileData> => {
    // Dynamic update based on in-memory operations
    const totalEarnings = transactions.reduce((acc, curr) => acc + curr.fee, 0);
    return delay({
      ...userProfile,
      totalProfit: 28000 + totalEarnings,
      transactions: 1200 + transactions.length,
    });
  },

  updateProfilePermission: async (granted: 'GRANTED' | 'DENIED'): Promise<ProfileData> => {
    userProfile.smsPermission = granted;
    return delay(userProfile);
  },

  // ── Fee Rules Endpoints (CRUD) ──
  getFeeRules: async (): Promise<FeeRule[]> => {
    return delay([...feeRules]);
  },

  addFeeRule: async (rule: Omit<FeeRule, 'id'>): Promise<FeeRule> => {
    const newRule: FeeRule = {
      ...rule,
      id: Math.random().toString(36).substring(2, 9),
    };
    feeRules.push(newRule);
    return delay(newRule);
  },

  editFeeRule: async (id: string, updated: Omit<FeeRule, 'id'>): Promise<FeeRule> => {
    const idx = feeRules.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Rule not found');
    const newRule = { id, ...updated };
    feeRules[idx] = newRule;
    return delay(newRule);
  },

  deleteFeeRule: async (id: string): Promise<{ success: boolean }> => {
    feeRules = feeRules.filter(r => r.id !== id);
    return delay({ success: true });
  },

  // ── Transactions Endpoints ──
  getTransactions: async (): Promise<DetailedTransaction[]> => {
    // Return latest transactions first
    return delay([...transactions].reverse());
  },

  addTransaction: async (txn: Omit<DetailedTransaction, 'id' | 'date' | 'time' | 'hasSms'>): Promise<DetailedTransaction> => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    const newTxn: DetailedTransaction = {
      ...txn,
      id: Math.random().toString(36).substring(2, 9),
      date: formattedDate,
      time: formattedTime,
      hasSms: true,
    };

    transactions.push(newTxn);
    return delay(newTxn);
  },

  // ── Report Endpoints ──
  getReportData: async (timeframe: Timeframe): Promise<{ summary: ReportSummary; breakdownData: FeeBreakdown[] }> => {
    // Dynamic summary calculations based on our in-memory transactions
    const baseSummary = reportSummaries[timeframe];

    let addedCashIn = 0;
    let addedCashOut = 0;
    let addedProfit = 0;
    let addedCount = 0;

    transactions.forEach(t => {
      addedCount++;
      addedProfit += t.fee;
      if (t.type === 'Cash In') {
        addedCashIn += t.amount;
      } else {
        addedCashOut += t.amount;
      }
    });

    const summary: ReportSummary = {
      profit: baseSummary.profit + addedProfit,
      transactions: baseSummary.transactions + addedCount,
      cashIn: baseSummary.cashIn + addedCashIn,
      cashOut: baseSummary.cashOut + addedCashOut,
    };

    return delay({
      summary,
      breakdownData: [...feeBreakdownList],
    });
  },

  // ── Home Summary Endpoints ──
  getHomeSummary: async (): Promise<HomeData> => {
    // Calculate stats dynamically from transaction memory
    let todayProfit = 485.00;
    let cashIn = 12400.00;
    let cashOut = 9800.00;
    let transactionCount = 38;

    transactions.forEach(tx => {
      todayProfit += tx.fee;
      transactionCount++;
      if (tx.type === 'Cash In') {
        cashIn += tx.amount;
      } else {
        cashOut += Math.abs(tx.amount);
      }
    });

    const weekStats = {
      fees: todayProfit * 5.2, // mock proportional weekly scaling
      transactions: transactionCount * 4,
      avgPerDay: (todayProfit * 5.2) / 7,
    };

    // Convert transactions to basic Home Transaction objects (excluding date, refNo)
    const homeRecent: Transaction[] = transactions
      .slice(-4)
      .reverse()
      .map(({ id, name, type, time, amount, fee, hasSms }) => ({
        id,
        name,
        type,
        time,
        amount,
        fee,
        hasSms,
      }));

    return delay({
      userName: userProfile.name.split(' ')[0], // Get first name e.g., 'John'
      todayProfit,
      cashIn,
      cashOut,
      transactionCount,
      weekStats,
      dailyProfits: [800, 1200, 600, 1800, 400, 200, todayProfit],
      recentTransactions: homeRecent,
    });
  },
};
