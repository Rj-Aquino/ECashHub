/**
 * ECashHub — Backend API Service
 *
 * Replaces the in-memory mock API with real HTTP calls to the Express backend.
 * The exported `api` object preserves the exact same function signatures so that
 * no screen components need to change.
 *
 * BASE_URL uses 10.0.2.2 so Android emulators can reach the host machine's
 * Docker-exposed port 3000. Adjust to a LAN IP for physical device testing.
 */

// ─── TYPES & INTERFACES ─────────────────────────────────────────────────── //

export type TransactionType = 'Cash In' | 'Cash Out';

export interface Transaction {
  id: string;
  name: string;
  type: TransactionType;
  createdAt: string;
  amount: number;
  fee: number;
  hasSms: boolean;
}

export interface DetailedTransaction {
  id: string;
  name: string;
  type: TransactionType;
  amount: number;
  fee: number;
  hasSms: boolean;
  refNo: string;

  // 🔥 NEW SINGLE SOURCE OF TRUTH
  createdAt: string;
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
  maxAmount: number | null;
  fee: number;
}

// ─── CONFIG ──────────────────────────────────────────────────────────────── //

/**
 * Reads from EXPO_PUBLIC_API_URL defined in frontend/.env
 * Android Emulator  → http://10.0.2.2:3000/api
 * Physical device   → http://<LAN-IP>:3000/api
 * iOS Simulator     → http://localhost:3000/api
 */
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000/api';

const TOKEN_KEY = 'ecashhub_jwt_token';

// ─── AUTH TOKEN MANAGEMENT ──────────────────────────────────────────────── //

export async function setAuthToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getAuthToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearAuthToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// ─── HTTP HELPERS ─────────────────────────────────────────────────────────── //

async function getHeaders(): Promise<HeadersInit> {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  const token = await getAuthToken();
  console.log('[API] token from SecureStore:', token ? 'EXISTS' : 'NULL');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function get<T>(path: string): Promise<T> {
  console.log(`[API] GET ${BASE_URL}${path}`);
  const headers = await getHeaders();
  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as any).message ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  console.log(`[API] POST ${BASE_URL}${path}`, body);
  const headers = await getHeaders();
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const b = await res.json().catch(() => ({}));
    throw new Error((b as any).message ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function put<T>(path: string, body: unknown): Promise<T> {
  console.log(`[API] PUT ${BASE_URL}${path}`, body);
  const headers = await getHeaders();
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const b = await res.json().catch(() => ({}));
    throw new Error((b as any).message ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function patch<T>(path: string, body: unknown): Promise<T> {
  console.log(`[API] PATCH ${BASE_URL}${path}`, body);
  const headers = await getHeaders();
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const b = await res.json().catch(() => ({}));
    throw new Error((b as any).message ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function del<T>(path: string): Promise<T> {
  console.log(`[API] DELETE ${BASE_URL}${path}`);
  const headers = await getHeaders();
  const res = await fetch(`${BASE_URL}${path}`, { method: 'DELETE', headers });
  if (!res.ok) {
    const b = await res.json().catch(() => ({}));
    throw new Error((b as any).message ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ─── API SERVICE ──────────────────────────────────────────────────────────── //

export const api = {
  // ── Auth Endpoints (Forgot Password & Login) ──

  login: (mobileNumber: string, password: string): Promise<{ success: boolean; token: string }> =>
    post('/auth/login', { mobileNumber, password }),

  sendOtp: (mobileNumber: string): Promise<{ success: boolean }> =>
    post('/auth/send-otp', { mobileNumber }),

  verifyOtp: (mobileNumber: string, otpCode: string): Promise<{ success: boolean }> =>
    post('/auth/verify-otp', { mobileNumber, otpCode }),

  changePassword: (oldPass: string, newPass: string): Promise<{ success: boolean }> =>
    post('/auth/change-password', { oldPassword: oldPass, newPassword: newPass }),

  resetPassword: (mobileNumber: string, otpCode: string, newPassword: string): Promise<{ success: boolean }> =>
    post('/auth/reset-password', { mobileNumber, otpCode, newPassword }),

  // ── Auth Endpoints (Registration) ──

  registerSendOtp: (mobileNumber: string): Promise<{ success: boolean }> =>
    post('/auth/register/send-otp', { mobileNumber }),

  registerVerifyOtp: (mobileNumber: string, otpCode: string): Promise<{ success: boolean }> =>
    post('/auth/register/verify-otp', { mobileNumber, otpCode }),

  registerAccount: (mobileNumber: string, otpCode: string, fullName: string, password: string): Promise<{ success: boolean; token: string }> =>
    post('/auth/register', { mobileNumber, otpCode, fullName, password }),

  // ── Profile Endpoints ──

  getProfileData: (): Promise<ProfileData> =>
    get('/profile'),

  updateProfileData: (updated: { name: string; storeName: string }): Promise<ProfileData> =>
    put('/profile', { fullName: updated.name, storeName: updated.storeName }),

  updateProfilePermission: (granted: 'GRANTED' | 'DENIED'): Promise<ProfileData> =>
    patch('/profile/permission', { smsPermission: granted }),

  // ── Fee Rules Endpoints (CRUD) ──

  getFeeRules: (): Promise<FeeRule[]> =>
    get('/fee-rules'),

  addFeeRule: (rule: Omit<FeeRule, 'id'>): Promise<FeeRule> =>
    post('/fee-rules', rule),

  editFeeRule: (id: string, updated: Omit<FeeRule, 'id'>): Promise<FeeRule> =>
    put(`/fee-rules/${id}`, updated),

  deleteFeeRule: (id: string): Promise<{ success: boolean }> =>
    del(`/fee-rules/${id}`),

  // ── Transactions Endpoints ──

  getTransactions: (): Promise<DetailedTransaction[]> =>
    get('/transactions'),

  addTransaction: (
    txn: Omit<DetailedTransaction, 'id' | 'date' | 'time' | 'hasSms'>,
  ): Promise<DetailedTransaction> =>
    post('/transactions', txn),

  // ── Report Endpoints ──

  getReportData: (
    timeframe: Timeframe,
  ): Promise<{ summary: ReportSummary; breakdownData: FeeBreakdown[] }> =>
    get(`/reports?timeframe=${timeframe}`),

  // ── Home Summary Endpoints ──

  getHomeSummary: (): Promise<HomeData> =>
    get('/home'),
};

/**
 * @deprecated Use `api` instead. Kept as an alias so any lingering
 * references to `mockApi` continue to compile without changes.
 */
export const mockApi = api;