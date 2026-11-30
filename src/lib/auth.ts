import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

/**
 * Credentials live in the iOS Keychain / Android Keystore through expo-secure-store,
 * never in plain AsyncStorage. Passwords are stored only as a salted SHA-256 hash.
 *
 * LIMITATION: one round of SHA-256 is not a proper password-hashing function and the
 * account exists on this phone only. This file is deliberately the only place that
 * knows how sign-in works, so it can be swapped for Firebase Auth without touching
 * any screen.
 */

const SESSION_KEY = 'fs.session';

export class AuthError extends Error {}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateCredentials(email: string, password: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normaliseEmail(email))) return 'Enter a valid email address.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return null;
}

async function accountKey(email: string): Promise<string> {
  // SecureStore keys only allow letters, digits, ".", "-" and "_", so hash the email.
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, normaliseEmail(email));
  return `fs.account.${digest}`;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

export async function signUp(email: string, password: string): Promise<string> {
  const problem = validateCredentials(email, password);
  if (problem) throw new AuthError(problem);
  const key = await accountKey(email);
  if (await SecureStore.getItemAsync(key)) throw new AuthError('An account with that email already exists.');
  const salt = toHex(await Crypto.getRandomBytesAsync(16));
  const hash = await hashPassword(password, salt);
  await SecureStore.setItemAsync(key, JSON.stringify({ salt, hash }));
  const user = normaliseEmail(email);
  await SecureStore.setItemAsync(SESSION_KEY, user);
  return user;
}

export async function signIn(email: string, password: string): Promise<string> {
  const problem = validateCredentials(email, password);
  if (problem) throw new AuthError(problem);
  const stored = await SecureStore.getItemAsync(await accountKey(email));
  // Same message for "no account" and "wrong password" so the form does not reveal which emails exist.
  const generic = new AuthError('Email or password is incorrect.');
  if (!stored) throw generic;
  const { salt, hash } = JSON.parse(stored) as { salt: string; hash: string };
  if ((await hashPassword(password, salt)) !== hash) throw generic;
  const user = normaliseEmail(email);
  await SecureStore.setItemAsync(SESSION_KEY, user);
  return user;
}

export async function signOut(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export async function currentUser(): Promise<string | null> {
  return SecureStore.getItemAsync(SESSION_KEY);
}
