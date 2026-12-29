import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';

export async function takePhoto() {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new Error('Izin kamera ditolak. Aktifkan lewat Pengaturan HP.');
  const res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
  return res.canceled ? null : res.assets[0].uri;
}
export async function keepPhoto(uri, name = '.jpg') {
  const file = new File(Paths.document, `struk-${Date.now()}${name.match(/\.\w+$/)?.[0] || ''}`);
  await new File(uri).copy(file);
  return file.uri;
}
export function deletePhoto(uri) {
  try { if (uri) new File(uri).delete(); } catch (e) { if (__DEV__) console.warn(e); }
}

export const isImage = (name = '') => /\.(jpe?g|png|webp|gif|heic)$/i.test(name);
export async function pickFile() {
  const res = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf', '*/*'], copyToCacheDirectory: true });
  return res.canceled ? null : { uri: res.assets[0].uri, name: res.assets[0].name };
}
