/**
 * Shapes of data sent to / received from the Express + MongoDB API.
 * Kept in sync with server/models/*.js.
 */
import type { PlatformId } from '../content/platforms';

export type TrialRequest = {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessType: string;
  state: string;
  gstin?: string;
  platform: PlatformId;
  password?: string;
};

export type TrialResponse = {
  trialId: string;
  trialKey: string;
  expiresAt: string; // ISO date
  accountCreated?: boolean;
};

export type OrderRequest = {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  state: string;
  gstin?: string;
  platform: PlatformId;
  amount: number; // display reference only; server always recalculates!
  password?: string;
};

export type CreateOrderResponse = {
  orderId: string;
  status: 'pending' | 'paid' | 'failed';
  amount: number;
  currency: string;
  gateway: 'razorpay' | 'sandbox';
  keyId: string | null;
  gatewayOrderId: string;
  paymentReference: string;
  sandboxToken?: string;
};

export type VerifyOrderRequest = {
  orderId: string;
  gatewayOrderId?: string;
  paymentId?: string;
  signature?: string;
  sandboxToken?: string;
  outcome?: 'paid' | 'failed';
};

export type OrderResponse = {
  orderId: string;
  status: 'paid' | 'pending' | 'failed';
  licenceKey?: string;
  paymentReference: string;
  amount?: number;
  invoiceNumber?: string;
};

export type LoginRequest = { email: string; password: string };
export type RegisterRequest = { name: string; email: string; password: string };

export type LoginResponse = {
  id?: string;
  name: string;
  email: string;
  role?: 'customer' | 'admin';
  licence: 'trial' | 'active' | 'expired';
  licenceStatus?: 'none' | 'trial' | 'active' | 'expired';
  licenceKey?: string | null;
  trialKey?: string | null;
  trialExpiresAt?: string | null;
  platform?: PlatformId;
  businessName?: string;
  phone?: string;
  state?: string;
  gstin?: string;
};

export type TrialRecord = Omit<TrialRequest, 'gstin' | 'password'> & {
  id: string;
  startedAt: string;
  expiresAt?: string;
  trialKey?: string;
  status: 'active' | 'expired' | 'converted';
};

export type OrderRecord = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  businessName: string;
  state?: string;
  gstin?: string;
  platform?: PlatformId;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  licenceKey?: string;
  invoiceNumber?: string;
  createdAt: string;
  reference: string;
};

export type AuthSessionResponse = {
  authenticated: boolean;
  user: LoginResponse | null;
  trial: TrialRecord | null;
  orders: OrderRecord[];
};
