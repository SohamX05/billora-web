import { VALID_PLATFORM_IDS } from '../config/platforms.js';

export const patterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  indianMobile: /^[6-9]\d{9}$/,
  gstin: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
};

export const indianStates = new Set([
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]);

export const businessTypes = new Set([
  'Retail shop', 'Wholesale / distribution', 'Food and restaurant', 'Services', 'Manufacturing', 'Other',
]);

export const normalisePhone = (value = '') =>
  String(value)
    .replace(/[\s-]/g, '')
    .replace(/^(\+91|91|0)(?=\d{10}$)/, '');

export const cleanText = (value = '') => String(value).trim();

export function validateEmail(email) {
  const clean = cleanText(email).toLowerCase();
  if (!clean) return { error: 'Enter your email address.' };
  if (!patterns.email.test(clean)) return { error: 'Enter a valid email address.' };
  return { value: clean };
}

export function validatePhone(phone) {
  const norm = normalisePhone(phone);
  if (!cleanText(phone)) return { error: 'Enter your mobile number.' };
  if (!patterns.indianMobile.test(norm)) return { error: 'Enter a valid 10-digit Indian mobile number.' };
  return { value: norm };
}

export function validateGstin(gstin) {
  const clean = cleanText(gstin).toUpperCase();
  if (!clean) return { value: undefined };
  if (!patterns.gstin.test(clean)) return { error: 'Enter a valid 15-character GSTIN, or leave it blank.' };
  return { value: clean };
}

export function validatePlatform(platform) {
  const clean = cleanText(platform).toLowerCase();
  if (!VALID_PLATFORM_IDS.includes(clean)) {
    return { error: 'Choose a supported device platform.' };
  }
  return { value: clean };
}

export function validatePassword(password, { optional = false } = {}) {
  const raw = String(password ?? '');
  if (!raw) {
    return optional ? { value: undefined } : { error: 'Enter a password.' };
  }
  if (raw.length < 8) {
    return { error: 'Password must be at least 8 characters long.' };
  }
  return { value: raw };
}

export function validateTrialInput(body = {}) {
  const name = cleanText(body.name);
  if (!name) return { error: 'Enter your full name.' };

  const emailRes = validateEmail(body.email);
  if (emailRes.error) return { error: emailRes.error };

  const phoneRes = validatePhone(body.phone);
  if (phoneRes.error) return { error: phoneRes.error };

  const businessName = cleanText(body.businessName);
  if (!businessName) return { error: 'Enter your business name.' };

  const businessType = cleanText(body.businessType);
  if (!businessTypes.has(businessType)) return { error: 'Choose a valid business type.' };

  const state = cleanText(body.state);
  if (!indianStates.has(state)) return { error: 'Choose a valid Indian state or union territory.' };

  const gstinRes = validateGstin(body.gstin);
  if (gstinRes.error) return { error: gstinRes.error };

  const platformRes = validatePlatform(body.platform);
  if (platformRes.error) return { error: platformRes.error };

  const passwordRes = validatePassword(body.password, { optional: true });
  if (passwordRes.error) return { error: passwordRes.error };

  return {
    data: {
      name,
      email: emailRes.value,
      phone: phoneRes.value,
      businessName,
      businessType,
      state,
      gstin: gstinRes.value,
      platform: platformRes.value,
      password: passwordRes.value,
    },
  };
}

export function validateOrderInput(body = {}) {
  const name = cleanText(body.name);
  if (!name) return { error: 'Enter your full name.' };

  const emailRes = validateEmail(body.email);
  if (emailRes.error) return { error: emailRes.error };

  const phoneRes = validatePhone(body.phone);
  if (phoneRes.error) return { error: phoneRes.error };

  const businessName = cleanText(body.businessName);
  if (!businessName) return { error: 'Enter your business name.' };

  const state = cleanText(body.state);
  if (!indianStates.has(state)) return { error: 'Choose a valid Indian state or union territory.' };

  const gstinRes = validateGstin(body.gstin);
  if (gstinRes.error) return { error: gstinRes.error };

  const platformRes = validatePlatform(body.platform);
  if (platformRes.error) return { error: platformRes.error };

  const passwordRes = validatePassword(body.password, { optional: true });
  if (passwordRes.error) return { error: passwordRes.error };

  return {
    data: {
      name,
      email: emailRes.value,
      phone: phoneRes.value,
      businessName,
      state,
      gstin: gstinRes.value,
      platform: platformRes.value,
      password: passwordRes.value,
    },
  };
}
