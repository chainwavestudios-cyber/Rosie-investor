/**
 * Client-side encryption for workspace-held records.
 *
 * The data key is generated in the browser and never uploaded. Only the
 * passphrase-wrapped copy of it is stored, so the server holds ciphertext it
 * cannot open. Losing the passphrase loses the records: that is the trade.
 *
 * AES-256-GCM · PBKDF2-SHA-256 (310,000 rounds) · 96-bit random IV per record.
 */

const encoder = new TextEncoder();
const ITERATIONS = 310000;
const IV_BYTES = 12;

export const CIPHER_LABEL = 'AES-256-GCM · PBKDF2-SHA-256 · 310,000 rounds';

function requireCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('This browser cannot encrypt in the page. Open the app in a current browser over a secure connection.');
  }
}

function randomBytes(length) {
  return crypto.getRandomValues(new Uint8Array(length));
}

function bytesToBase64(bytes) {
  let binary = '';
  const view = new Uint8Array(bytes);
  for (let index = 0; index < view.length; index += 1) binary += String.fromCharCode(view[index]);
  return btoa(binary);
}

function base64ToBytes(value) {
  return Uint8Array.from(atob(value || ''), (char) => char.charCodeAt(0));
}

async function digest(raw) {
  return bytesToBase64(await crypto.subtle.digest('SHA-256', raw)).slice(0, 32);
}

export function formatFingerprint(fingerprint) {
  return (fingerprint || '').toUpperCase().replace(/(.{4})/g, '$1 ').trim();
}

async function deriveWrappingKey(passphrase, salt) {
  const base = await crypto.subtle.importKey('raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: base64ToBytes(salt), iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createKeyBundle(passphrase) {
  requireCrypto();
  const dataKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', dataKey));
  const salt = bytesToBase64(randomBytes(16));
  const kek = await deriveWrappingKey(passphrase, salt);
  const iv = randomBytes(IV_BYTES);
  const wrapped = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, raw));
  const payload = new Uint8Array(IV_BYTES + wrapped.length);
  payload.set(iv, 0);
  payload.set(wrapped, IV_BYTES);

  return {
    salt,
    wrapped: bytesToBase64(payload),
    fingerprint: await digest(raw),
    key: dataKey,
  };
}

export async function unlockKey(passphrase, bundle) {
  requireCrypto();
  if (!bundle?.salt || !bundle?.wrapped) throw new Error('This workspace has no data key yet.');

  const kek = await deriveWrappingKey(passphrase, bundle.salt);
  const payload = base64ToBytes(bundle.wrapped);
  let raw;
  try {
    raw = new Uint8Array(
      await crypto.subtle.decrypt({ name: 'AES-GCM', iv: payload.slice(0, IV_BYTES) }, kek, payload.slice(IV_BYTES))
    );
  } catch {
    throw new Error('That passphrase does not open this workspace key.');
  }
  if (bundle.fingerprint && (await digest(raw)) !== bundle.fingerprint) {
    throw new Error('That passphrase does not open this workspace key.');
  }
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptText(key, text) {
  requireCrypto();
  const iv = randomBytes(IV_BYTES);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(text));
  return { ciphertext: bytesToBase64(ciphertext), iv: bytesToBase64(iv) };
}

export async function decryptText(key, ciphertext, iv) {
  requireCrypto();
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: base64ToBytes(iv) },
    key,
    base64ToBytes(ciphertext)
  );
  return new TextDecoder().decode(plain);
}

/* The unlocked key lives in this tab's memory only: never a cookie, never storage. */
let sessionKey = null;

export function holdKey(key) {
  sessionKey = key;
}

export function heldKey() {
  return sessionKey;
}

export function lockSession() {
  sessionKey = null;
}