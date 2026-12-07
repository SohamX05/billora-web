import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomChars(length) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

export function generatePublicId(prefix) {
  return `${prefix}-${randomChars(6)}`;
}

export function generateTrialKey() {
  return `BILL-TRL-${randomChars(4)}-${randomChars(4)}`;
}

export function generateLicenceKey() {
  return `BILL-PRO-${randomChars(4)}-${randomChars(4)}-${randomChars(4)}`;
}

export function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  return `BLR-${year}-${randomChars(6)}`;
}

export function hashToken(raw) {
  return crypto.createHash('sha256').update(String(raw)).digest('hex');
}
