/**
 * All calls the UI makes. Components import ONLY from here.
 */
import { USE_MOCK, apiRequest, fakeDelay, fakeId } from './client';
import type {
  AuthSessionResponse,
  CreateOrderResponse,
  LoginRequest,
  LoginResponse,
  OrderRecord,
  OrderRequest,
  OrderResponse,
  RegisterRequest,
  TrialRecord,
  TrialRequest,
  TrialResponse,
  VerifyOrderRequest,
} from './types';
import type { PlatformId } from '../content/platforms';
import { demoOrders, demoTrials } from '../content/adminDemo';
import { finalPrice, pricing } from '../content/pricing';

const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export function getDownloadUrl(platform: PlatformId): string {
  return `${BASE}/api/download/${platform}`;
}

export async function startTrial(data: TrialRequest): Promise<TrialResponse> {
  if (USE_MOCK) {
    await fakeDelay();
    const expires = new Date(Date.now() + pricing.trialDays * 86_400_000);
    return { trialId: fakeId('TRIAL'), trialKey: fakeId('DEMO-KEY'), expiresAt: expires.toISOString() };
  }
  return apiRequest<TrialResponse>('/trials', { method: 'POST', body: JSON.stringify(data) });
}

export async function createOrder(data: OrderRequest): Promise<CreateOrderResponse> {
  if (USE_MOCK) {
    await fakeDelay(700);
    return {
      orderId: fakeId('ORDER'),
      status: 'pending',
      amount: finalPrice(),
      currency: 'INR',
      gateway: 'sandbox',
      keyId: null,
      gatewayOrderId: fakeId('ORD-GW'),
      paymentReference: fakeId('DEMO-PAY'),
      sandboxToken: 'mock',
    };
  }
  return apiRequest<CreateOrderResponse>('/orders', { method: 'POST', body: JSON.stringify(data) });
}

export async function verifyOrder(data: VerifyOrderRequest): Promise<OrderResponse> {
  if (USE_MOCK) {
    await fakeDelay(500);
    if (data.outcome === 'failed') {
      throw new Error('Test payment was cancelled.');
    }
    return {
      orderId: data.orderId,
      status: 'paid',
      licenceKey: fakeId('DEMO-LIC'),
      paymentReference: data.paymentId ?? fakeId('DEMO-PAY'),
      amount: finalPrice(),
    };
  }
  return apiRequest<OrderResponse>('/orders/verify', { method: 'POST', body: JSON.stringify(data) });
}

export async function login(data: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCK) {
    await fakeDelay();
    void data;
    throw new Error('Backend mock mode is enabled. Set VITE_USE_MOCK_API=false to log in.');
  }
  return apiRequest<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) });
}

export async function registerAccount(data: RegisterRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) });
}

export async function logout(): Promise<void> {
  if (USE_MOCK) return;
  await apiRequest<{ ok: boolean }>('/auth/logout', { method: 'POST' });
}

export async function fetchSession(): Promise<AuthSessionResponse> {
  if (USE_MOCK) {
    return { authenticated: false, user: null, trial: null, orders: [] };
  }
  return apiRequest<AuthSessionResponse>('/auth/me');
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, password: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
}

export async function fetchTrials(): Promise<TrialRecord[]> {
  if (USE_MOCK) {
    await fakeDelay(300);
    return demoTrials;
  }
  return apiRequest<TrialRecord[]>('/admin/trials');
}

export async function fetchOrders(): Promise<OrderRecord[]> {
  if (USE_MOCK) {
    await fakeDelay(300);
    return demoOrders;
  }
  return apiRequest<OrderRecord[]>('/admin/orders');
}

export async function updateTrialStatus(id: string, status: TrialRecord['status']): Promise<TrialRecord> {
  return apiRequest<TrialRecord>(`/admin/trials/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
