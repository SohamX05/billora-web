import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder, verifyOrder } from '../../api';
import type { CreateOrderResponse } from '../../api/types';
import { platforms, type PlatformId } from '../../content/platforms';
import { finalPrice, pricing, taxAmounts } from '../../content/pricing';
import { useAuth } from '../../hooks/useAuth';
import { formatINRWhole } from '../../lib/format';
import { checkEmail, checkGstin, checkPhone, indianStates, normalisePhone, required, type Errors } from '../../lib/validation';
import { SelectField, TextField } from '../ui/Field';
import { DemoNote } from '../ui/DemoNote';
import type { ThankYouState } from '../../pages/ThankYouPage';

type Values = {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  state: string;
  gstin: string;
  platform: PlatformId;
  password: string;
  agree: boolean;
};
type Key = keyof Values;

type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const initial: Values = {
  name: '',
  email: '',
  phone: '',
  businessName: '',
  state: '',
  gstin: '',
  platform: 'windows',
  password: '',
  agree: false,
};

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PurchaseForm() {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sandboxOrder, setSandboxOrder] = useState<CreateOrderResponse | null>(null);
  const total = finalPrice();
  const taxes = taxAmounts();

  const set = <K extends Key>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const finishVerifiedPurchase = async (verified: Awaited<ReturnType<typeof verifyOrder>>) => {
    await refreshSession();
    const state: ThankYouState = {
      kind: 'purchase',
      name: values.name.trim(),
      platform: values.platform,
      key: verified.licenceKey ?? '',
      orderId: verified.orderId,
      reference: verified.paymentReference,
      amount: verified.amount ?? total,
      invoiceNumber: verified.invoiceNumber,
    };
    navigate('/thank-you', { state });
  };

  const openRazorpayCheckout = async (order: CreateOrderResponse) => {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay || !order.keyId) {
      throw new Error('Could not load Razorpay checkout. Check your internet connection or try again.');
    }

    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount * 100,
      currency: order.currency,
      name: 'Billora',
      description: pricing.planName,
      order_id: order.gatewayOrderId,
      prefill: {
        name: values.name.trim(),
        email: values.email.trim(),
        contact: normalisePhone(values.phone),
      },
      theme: { color: '#0C4A4E' },
      handler: async (resp: RazorpaySuccessResponse) => {
        setVerifying(true);
        setServerError('');
        try {
          const verified = await verifyOrder({
            orderId: order.orderId,
            gatewayOrderId: resp.razorpay_order_id,
            paymentId: resp.razorpay_payment_id,
            signature: resp.razorpay_signature,
          });
          await finishVerifiedPurchase(verified);
        } catch (err) {
          setServerError(err instanceof Error ? err.message : 'Payment verification failed.');
          setSubmitting(false);
          setVerifying(false);
        }
      },
      modal: {
        ondismiss: () => {
          setSubmitting(false);
          setVerifying(false);
          setServerError('Payment was cancelled before completion. You have not been charged.');
        },
      },
    });
    rzp.open();
  };

  const onSandboxOutcome = async (outcome: 'paid' | 'failed') => {
    if (!sandboxOrder) return;
    setVerifying(true);
    setServerError('');
    try {
      const verified = await verifyOrder({
        orderId: sandboxOrder.orderId,
        gatewayOrderId: sandboxOrder.gatewayOrderId,
        sandboxToken: sandboxOrder.sandboxToken,
        outcome,
      });
      await finishVerifiedPurchase(verified);
    } catch (err) {
      setSandboxOrder(null);
      setServerError(err instanceof Error ? err.message : 'Payment failed or was cancelled.');
    } finally {
      setVerifying(false);
      setSubmitting(false);
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: Errors<Key> = {
      name: required(values.name, 'Full name'),
      email: checkEmail(values.email),
      phone: checkPhone(values.phone),
      businessName: required(values.businessName, 'Business name'),
      state: values.state ? undefined : 'Choose your state.',
      gstin: checkGstin(values.gstin),
      password: values.password && values.password.length < 8 ? 'Password must be at least 8 characters.' : undefined,
      agree: values.agree ? undefined : 'Tick the box to accept the terms and refund policy.',
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setSubmitting(true);
    setServerError('');
    setSandboxOrder(null);
    try {
      const created = await createOrder({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: normalisePhone(values.phone),
        businessName: values.businessName.trim(),
        state: values.state,
        gstin: values.gstin.trim().toUpperCase() || undefined,
        platform: values.platform,
        amount: total,
        password: values.password || undefined,
      });

      if (created.gateway === 'razorpay' && created.keyId) {
        await openRazorpayCheckout(created);
        return;
      }

      setSandboxOrder(created);
      setSubmitting(false);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Payment could not be started. Try again.');
      setSubmitting(false);
    }
  };

  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      <div className="form__intro">
        <h3>Buy your Billora licence</h3>
        <p>Pay once and keep billing. Your licence key and download link appear right after payment verification.</p>
      </div>

      <div className="form__split">
        <div className="form__grid">
          <TextField label="Full name" name="name" autoComplete="name" value={values.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
          <TextField label="Email" name="email" type="email" autoComplete="email" value={values.email} error={errors.email} hint="Your invoice and licence key go here." onChange={(e) => set('email', e.target.value)} />
          <TextField label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" value={values.phone} error={errors.phone} onChange={(e) => set('phone', e.target.value)} />
          <TextField label="Business name" name="businessName" autoComplete="organization" value={values.businessName} error={errors.businessName} onChange={(e) => set('businessName', e.target.value)} />
          <SelectField
            label="State"
            name="state"
            value={values.state}
            error={errors.state}
            placeholder="Choose your state"
            options={indianStates.map((s) => ({ value: s, label: s }))}
            onChange={(e) => set('state', e.target.value)}
          />
          <TextField
            label="GSTIN for invoice"
            optional
            name="gstin"
            autoCapitalize="characters"
            maxLength={15}
            value={values.gstin}
            error={errors.gstin}
            hint="Add it to appear on your tax receipt."
            onChange={(e) => set('gstin', e.target.value.toUpperCase())}
          />
          <SelectField
            label="Download for"
            name="platform"
            value={values.platform}
            options={platforms.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(e) => set('platform', e.target.value as PlatformId)}
          />
          <TextField
            label="Account password"
            optional
            name="purchasePassword"
            type="password"
            autoComplete="new-password"
            value={values.password}
            error={errors.password}
            hint="Optional (min 8 chars) to access your licence online."
            onChange={(e) => set('password', e.target.value)}
          />
        </div>

        <aside className="summary" aria-label="Order summary">
          <h4 className="summary__title">Order summary</h4>
          <dl className="summary__rows tnum">
            <div>
              <dt>{pricing.planName}</dt>
              <dd>{formatINRWhole(pricing.basePrice)}</dd>
            </div>
            {taxes.map((t) => (
              <div key={t.label}>
                <dt>
                  {t.label} {t.percent}%
                </dt>
                <dd>{formatINRWhole(t.amount)}</dd>
              </div>
            ))}
            <div className="summary__total">
              <dt>To pay</dt>
              <dd>{formatINRWhole(total)}</dd>
            </div>
          </dl>
          <p className="summary__note">{pricing.billingNote} Price inclusive of GST.</p>
        </aside>
      </div>

      <label className="check">
        <input type="checkbox" checked={values.agree} aria-invalid={errors.agree ? true : undefined} onChange={(e) => set('agree', e.target.checked)} />
        <span>
          I agree to the <Link to="/terms">terms of use</Link> and <Link to="/refund">refund policy</Link>.
        </span>
      </label>
      {errors.agree && <p className="field__error">{errors.agree}</p>}
      {serverError && (
        <p className="form-alert form-alert--error" role="alert">
          {serverError}
        </p>
      )}

      {sandboxOrder && (
        <div className="sandbox-checkout" role="region" aria-label="Razorpay test fallback checkout">
          <DemoNote title="Razorpay test mode">
            Razorpay API keys are not set in <code>server/.env</code> yet, so the server created order{' '}
            <strong>{sandboxOrder.orderId}</strong> ({formatINRWhole(sandboxOrder.amount)}) in sandbox fallback mode.
          </DemoNote>
          <div className="sandbox-checkout__actions">
            <button type="button" className="btn btn--solid btn--sm" disabled={verifying} onClick={() => onSandboxOutcome('paid')}>
              {verifying && <span className="spinner" aria-hidden="true" />}
              {verifying ? 'Verifying payment…' : `Complete test payment (${formatINRWhole(sandboxOrder.amount)})`}
            </button>
            <button type="button" className="btn btn--outline btn--sm" disabled={verifying} onClick={() => onSandboxOutcome('failed')}>
              Cancel / simulate failure
            </button>
          </div>
        </div>
      )}

      <div className="form__actions">
        <button type="submit" className="btn btn--solid btn--lg" disabled={submitting || verifying}>
          {(submitting || verifying) && <span className="spinner" aria-hidden="true" />}
          {submitting ? 'Preparing checkout…' : verifying ? 'Verifying payment…' : `Pay ${formatINRWhole(total)}`}
        </button>
        <p className="form__fine">Secured by Razorpay checkout with server-side signature verification.</p>
      </div>
    </form>
  );
}
