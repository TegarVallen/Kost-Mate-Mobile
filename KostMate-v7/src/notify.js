import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Alert, Platform } from 'react-native';
// Expo Go Android tidak mendukung push, jadi modulnya hanya dimuat di APK/dev build.
const go = Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
export const N = go ? null : require('expo-notifications');
N?.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });

export async function allow() {
  if (!N) throw new Error('Notifikasi butuh APK, tidak bisa di Expo Go Android.');
  if (Platform.OS === 'android') await N.setNotificationChannelAsync('default', { name: 'KostMate', importance: N.AndroidImportance.HIGH });
  if (!(await N.requestPermissionsAsync()).granted) throw new Error('Izin notifikasi ditolak.');
}
export async function notify(title, body, data = {}) {
  try { await allow(); await N.scheduleNotificationAsync({ content: { title, body, data }, trigger: null }); }
  catch { Alert.alert(title, body); }
}
export async function getToken() {
  await allow();
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new Error('projectId belum ada. Jalankan: npx eas-cli init');
  return (await N.getExpoPushTokenAsync({ projectId })).data;
}
export async function sendPush(to, title, body) {
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, title, body, channelId: 'default', data: { screen: 'info', body } }),
  });
  const json = await res.json();
  if (!res.ok || json.data?.status === 'error') throw new Error(json.data?.message || 'Gagal mengirim.');
}
