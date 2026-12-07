/**
 * Front-end form checks. These only help the visitor fill the form correctly.
 * TODO(backend): repeat every check on the server. Never trust the browser.
 */

export const patterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  // Indian mobile: 10 digits starting 6–9. Optional +91 / 0 prefix is stripped first.
  indianMobile: /^[6-9]\d{9}$/,
  // GSTIN: 2-digit state code, 10-char PAN, entity number, 'Z', checksum.
  gstin: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
};

export const normalisePhone = (value: string) => value.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');

export type Errors<T extends string> = Partial<Record<T, string>>;

export function required(value: string, label: string) {
  return value.trim() ? undefined : `Enter your ${label.toLowerCase()}.`;
}

export function checkEmail(value: string) {
  if (!value.trim()) return 'Enter your email address.';
  return patterns.email.test(value.trim()) ? undefined : 'Enter an email address like name@example.com.';
}

export function checkPhone(value: string) {
  if (!value.trim()) return 'Enter your mobile number.';
  return patterns.indianMobile.test(normalisePhone(value)) ? undefined : 'Enter a 10-digit Indian mobile number, for example 98765 43210.';
}

export function checkGstin(value: string) {
  if (!value.trim()) return undefined; // optional
  return patterns.gstin.test(value.trim().toUpperCase()) ? undefined : 'GSTIN should be 15 characters, for example 08ABCDE1234F1Z5. Leave it empty if you don’t have one.';
}

export const indianStates = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

// MADE-UP: business type options. Edit to match your target customers.
export const businessTypes = ['Retail shop', 'Wholesale / distribution', 'Food and restaurant', 'Services', 'Manufacturing', 'Other'];
