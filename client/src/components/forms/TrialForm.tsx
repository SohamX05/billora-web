import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { startTrial } from '../../api';
import type { TrialRequest } from '../../api/types';
import { platforms, type PlatformId } from '../../content/platforms';
import { pricing } from '../../content/pricing';
import { useAuth } from '../../hooks/useAuth';
import { businessTypes, checkEmail, checkGstin, checkPhone, indianStates, normalisePhone, required, type Errors } from '../../lib/validation';
import { SelectField, TextField } from '../ui/Field';
import type { ThankYouState } from '../../pages/ThankYouPage';

type Values = Omit<TrialRequest, 'platform'> & { platform: PlatformId | ''; password: string; agree: boolean };
type Key = keyof Values;

const initial: Values = {
  name: '',
  email: '',
  phone: '',
  businessName: '',
  businessType: '',
  state: '',
  gstin: '',
  platform: 'windows',
  password: '',
  agree: false,
};

export function validateTrial(v: Values): Errors<Key> {
  return {
    name: required(v.name, 'Full name'),
    email: checkEmail(v.email),
    phone: checkPhone(v.phone),
    businessName: required(v.businessName, 'Business name'),
    businessType: v.businessType ? undefined : 'Choose your type of business.',
    state: v.state ? undefined : 'Choose your state.',
    gstin: checkGstin(v.gstin ?? ''),
    platform: v.platform ? undefined : 'Choose where you will use Billora.',
    password: v.password && v.password.length < 8 ? 'Password must be at least 8 characters.' : undefined,
    agree: v.agree ? undefined : 'Tick the box to accept the terms and privacy policy.',
  };
}

export function TrialForm() {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = <K extends Key>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateTrial(values);
    const firstBad = (Object.keys(found) as Key[]).find((k) => found[k]);
    setErrors(found);
    if (firstBad) {
      e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setSubmitting(true);
    setServerError('');
    try {
      const { agree: _agree, password, ...rest } = values;
      void _agree;
      const res = await startTrial({
        ...rest,
        platform: values.platform as PlatformId,
        phone: normalisePhone(values.phone),
        gstin: values.gstin?.trim().toUpperCase() || undefined,
        password: password || undefined,
      });
      if (res.accountCreated) {
        await refreshSession();
      }
      const state: ThankYouState = {
        kind: 'trial',
        name: values.name.trim(),
        platform: values.platform as PlatformId,
        key: res.trialKey,
        expiresAt: res.expiresAt,
      };
      navigate('/thank-you', { state });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not start the trial. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      <div className="form__intro">
        <h3>Try every feature free for {pricing.trialDays} days</h3>
        <p>Tell us a little about your business. We’ll generate your trial key and take you straight to the download.</p>
      </div>

      <div className="form__grid">
        <TextField label="Full name" name="name" autoComplete="name" value={values.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
        <TextField label="Email" name="email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={(e) => set('email', e.target.value)} />
        <TextField
          label="Mobile number"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={values.phone}
          error={errors.phone}
          hint="10 digits. One free trial per email and phone."
          onChange={(e) => set('phone', e.target.value)}
        />
        <TextField label="Business name" name="businessName" autoComplete="organization" value={values.businessName} error={errors.businessName} onChange={(e) => set('businessName', e.target.value)} />
        <SelectField
          label="Type of business"
          name="businessType"
          value={values.businessType}
          error={errors.businessType}
          placeholder="Choose one"
          options={businessTypes.map((b) => ({ value: b, label: b }))}
          onChange={(e) => set('businessType', e.target.value)}
        />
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
          label="GSTIN"
          optional
          name="gstin"
          autoCapitalize="characters"
          maxLength={15}
          value={values.gstin}
          error={errors.gstin}
          onChange={(e) => set('gstin', e.target.value.toUpperCase())}
        />
        <SelectField
          label="Where will you use Billora?"
          name="platform"
          value={values.platform}
          error={errors.platform}
          options={platforms.map((p) => ({ value: p.id, label: p.name }))}
          onChange={(e) => set('platform', e.target.value as PlatformId)}
        />
        <TextField
          label="Account password"
          optional
          name="trialPassword"
          type="password"
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          hint="Optional (min 8 chars) to view your trial key anytime."
          onChange={(e) => set('password', e.target.value)}
        />
      </div>

      <label className="check">
        <input type="checkbox" checked={values.agree} aria-invalid={errors.agree ? true : undefined} onChange={(e) => set('agree', e.target.checked)} />
        <span>
          I agree to the <Link to="/terms">terms of use</Link> and <Link to="/privacy">privacy policy</Link>.
        </span>
      </label>
      {errors.agree && <p className="field__error">{errors.agree}</p>}
      {serverError && (
        <p className="form-alert form-alert--error" role="alert">
          {serverError}
        </p>
      )}

      <div className="form__actions">
        <button type="submit" className="btn btn--solid btn--lg" disabled={submitting}>
          {submitting && <span className="spinner" aria-hidden="true" />}
          {submitting ? 'Starting your trial…' : 'Start free trial'}
        </button>
        <p className="form__fine">No card needed. One free trial per business.</p>
      </div>
    </form>
  );
}
