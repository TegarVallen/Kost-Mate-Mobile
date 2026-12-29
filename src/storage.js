import AsyncStorage from '@react-native-async-storage/async-storage';
let owner = '';
export const setOwner = (o) => { owner = o; };
export const getOwner = () => owner;
const key = () => 'kostmate:transactions' + owner;
export async function load() {
  const raw = await AsyncStorage.getItem(key());
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error('Data tidak valid');
  return data;
}
export const save = (items) => AsyncStorage.setItem(key(), JSON.stringify(items));
export const wipe = () => AsyncStorage.multiRemove(['transactions', 'settings', 'tasks', 'reminders'].map((k) => 'kostmate:' + k + owner));
