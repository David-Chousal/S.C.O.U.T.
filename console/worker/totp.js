/* Authenticator-app codes (TOTP, RFC 6238: SHA-1, 6 digits, 30 seconds, what every app supports)
 * and the encryption of their secrets. WebCrypto only.
 *
 * A code can only be checked with its secret, so the secret cannot be stored as a hash. It is
 * encrypted with TWO_FACTOR_KEY, a Worker secret that is not in the database or its backups, and
 * bound to its owner's ID so one row's secret cannot be copied onto another account. */

import { b64url, constantTimeEqual, fromB64url } from "./crypto.js";

export const STEP_MS = 30_000;
const SECRET_BYTES = 20;
const KEY_BYTES = 32;
const IV_BYTES = 12;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const ISSUER = "S.C.O.U.T. Console";

const encoder = new TextEncoder();

export function base32(bytes) {
  let out = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = ((buffer << 8) | byte) & 0xfff;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += ALPHABET[(buffer >> bits) & 31];
    }
  }
  return bits ? out + ALPHABET[(buffer << (5 - bits)) & 31] : out;
}

export const newSecret = () => crypto.getRandomValues(new Uint8Array(SECRET_BYTES));

/** What the QR code holds. */
export function otpauthUrl(secret, email) {
  const label = `${encodeURIComponent(ISSUER)}:${encodeURIComponent(email)}`;
  return `otpauth://totp/${label}?secret=${base32(secret)}&issuer=${encodeURIComponent(ISSUER)}`;
}

async function codeAt(key, step) {
  const counter = new DataView(new ArrayBuffer(8));
  counter.setBigUint64(0, BigInt(step));
  const mac = new DataView(await crypto.subtle.sign("HMAC", key, counter.buffer));
  const offset = mac.getUint8(mac.byteLength - 1) & 15;
  return String((mac.getUint32(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

const hmacKey = (secret) => crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);

/** The code an app shows at `now` (tests, and nothing else, need this). */
export async function totp(secret, now = Date.now()) {
  return codeAt(await hmacKey(secret), Math.floor(now / STEP_MS));
}

/** The time step `code` belongs to, allowing a clock 30 seconds off either way; null if none. */
export async function matchingStep(secret, code, now = Date.now()) {
  const key = await hmacKey(secret);
  const current = Math.floor(now / STEP_MS);
  let match = null;
  for (const step of [current - 1, current, current + 1]) {
    if (constantTimeEqual(await codeAt(key, step), code)) match = step;
  }
  return match;
}

function keyBytes(env) {
  try {
    const bytes = fromB64url((env.TWO_FACTOR_KEY || "").trim().replace(/=+$/, ""));
    return bytes.length === KEY_BYTES ? bytes : null;
  } catch {
    return null;
  }
}

/** Whether this console can keep secrets: TWO_FACTOR_KEY is set and is 32 bytes. */
export const twoFactorAvailable = (env) => keyBytes(env) !== null;

async function cipherKey(env) {
  const bytes = keyBytes(env);
  if (!bytes) throw new Error("TWO_FACTOR_KEY is missing or is not 32 bytes");
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function sealSecret(env, userId, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(userId) }, await cipherKey(env), secret);
  return `v1.${b64url(iv)}.${b64url(new Uint8Array(sealed))}`;
}

/** Throws when the key is missing, wrong, or the row belongs to someone else. */
export async function openSecret(env, userId, stored) {
  const [, iv, sealed] = stored.split(".");
  const secret = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromB64url(iv), additionalData: encoder.encode(userId) }, await cipherKey(env), fromB64url(sealed));
  return new Uint8Array(secret);
}
