import AsyncStorage from '@react-native-async-storage/async-storage';
import { N, allow } from './notify';
import { getOwner } from './storage';
const key = () => 'kostmate:reminders' + getOwner();
export const loadReminders = async () => JSON.parse((await AsyncStorage.getItem(key())) || '[]');
export const saveReminders = (list) => AsyncStorage.setItem(key(), JSON.stringify(list));
export const cancel = async (id) => { if (N && id) await N.cancelScheduledNotificationAsync(id); };

export function nextDate(r, now = new Date()) {
  if (!r.monthly) return new Date(r.year, r.month - 1, r.day, r.hour, r.minute);
  const d = new Date(now.getFullYear(), now.getMonth(), r.day, r.hour, r.minute);
  if (d <= now) d.setMonth(d.getMonth() + 1);
  return d;
}
export function parse(title, date, time, monthly) {
  const d = date.trim().match(monthly ? /^(\d{1,2})$/ : /^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  const t = time.trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!title.trim()) throw new Error('Isi nama pengingat.');
  if (!d) throw new Error(monthly ? 'Isi tanggal 1–28.' : 'Format tanggal: 05-01-2027.');
  if (!t || +t[1] > 23 || +t[2] > 59) throw new Error('Format jam: 08:00.');
  const r = { title: title.trim(), monthly, day: +d[1], month: +d[2] || 0, year: +d[3] || 0, hour: +t[1], minute: +t[2] };
  if (monthly && (r.day < 1 || r.day > 28)) throw new Error('Untuk bulanan, isi tanggal 1–28.');
  if (!monthly) {
    const x = nextDate(r);
    if (x.getDate() !== r.day || x.getMonth() !== r.month - 1) throw new Error('Tanggal tidak ada.');
    if (x <= new Date()) throw new Error('Waktunya sudah lewat.');
  }
  return r;
}
export async function schedule(r) {
  if (!N) return null; // Expo Go Android: hanya tersimpan
  await allow();
  const content = { title: 'Pengingat KostMate', body: r.title, data: { screen: 'info', body: r.title } };
  const trigger = r.monthly
    ? { type: N.SchedulableTriggerInputTypes.MONTHLY, day: r.day, hour: r.hour, minute: r.minute, channelId: 'default' }
    : { type: N.SchedulableTriggerInputTypes.DATE, date: nextDate(r), channelId: 'default' };
  return N.scheduleNotificationAsync({ content, trigger });
}
