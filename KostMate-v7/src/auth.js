import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { setOwner } from './storage';
const OLD = 'kostmate.account'; // akun dari versi lama
const sha = (s) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, s);
const keyFor = async (name) => `${OLD}.${await sha(name.toLowerCase())}`;

async function find(name) {
  const key = await keyFor(name);
  const raw = await SecureStore.getItemAsync(key);
  if (raw) return { key, acc: JSON.parse(raw) };
  const old = await SecureStore.getItemAsync(OLD);
  const acc = old && JSON.parse(old);
  return acc && acc.name.toLowerCase() === name.toLowerCase() ? { key: OLD, acc } : null;
}
export async function register(name, pw) {
  if (await find(name)) throw new Error('Nama sudah dipakai. Pilih nama lain atau masuk.');
  const salt = Crypto.randomUUID();
  const owner = `.${salt}`;
  await SecureStore.setItemAsync(await keyFor(name), JSON.stringify({ name, salt, owner, hash: await sha(salt + pw) }));
  setOwner(owner);
  return name;
}
export async function login(name, pw) {
  const found = await find(name);
  if (!found || found.acc.hash !== (await sha(found.acc.salt + pw))) throw new Error('Nama atau kata sandi salah.');
  setOwner(found.acc.owner || ''); // akun lama tetap memakai data lama
  return found.acc.name;
}
export async function removeAccount(name) {
  const found = await find(name);
  if (!found) throw new Error('Akun tidak ditemukan.');
  setOwner(found.acc.owner || '');
  await SecureStore.deleteItemAsync(found.key);
}
