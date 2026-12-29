import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { login, register, removeAccount } from './auth';
import { deletePhoto } from './photo';
import { cancel, loadReminders } from './reminder';
import { load, wipe } from './storage';
import { Button, C } from './ui';

export default function Login({ onLogin }) {
  const [daftar, setDaftar] = useState(false);
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ganti = () => { setDaftar(!daftar); setPw(''); setPw2(''); setError(''); };

  async function submit() {
    const user = name.trim();
    if (!user || pw.length < 6) return setError('Isi nama dan kata sandi minimal 6 karakter.');
    if (daftar && pw !== pw2) return setError('Konfirmasi kata sandi tidak sama.');
    setBusy(true); setError('');
    try { onLogin(await (daftar ? register : login)(user, pw)); }
    catch (e) { setError(e.message); setBusy(false); }
  }
  const reset = () => {
    if (!name.trim()) return setError('Isi nama akun yang ingin direset.');
    Alert.alert('Reset akun?', `Akun "${name.trim()}" dan catatannya akan dihapus.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => {
        try {
          await removeAccount(name.trim());
          (await load().catch(() => [])).forEach((x) => deletePhoto(x.photo));
          for (const r of await loadReminders().catch(() => [])) await cancel(r.noteId).catch(() => {});
          await wipe(); setPw(''); setError('Akun dihapus. Silakan daftar lagi.');
        } catch (e) { setError(e.message); }
      } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.teal }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.wrap}>
          <Image source={require('../assets/splash.png')} style={s.logo} />
          <Text style={s.title}>KostMate</Text>
          <Text style={s.tag}>Teman ngatur uang anak kos · v{require('../app.json').expo.version}</Text>
          <View style={s.card}>
            <Text style={s.head}>{daftar ? 'Daftar akun baru' : 'Masuk'}</Text>
            <TextInput style={s.input} placeholder="Nama pengguna" placeholderTextColor="#8A7566" autoCapitalize="none" value={name} onChangeText={setName} maxLength={30} />
            <TextInput style={s.input} placeholder="Kata sandi" placeholderTextColor="#8A7566" secureTextEntry value={pw} onChangeText={setPw} />
            {daftar && <TextInput style={s.input} placeholder="Ulangi kata sandi" placeholderTextColor="#8A7566" secureTextEntry value={pw2} onChangeText={setPw2} />}
            {!!error && <Text style={{ color: C.red }}>{error}</Text>}
            <Button label={busy ? 'Memproses…' : daftar ? 'Daftar' : 'Masuk'} disabled={busy} onPress={submit} />
            <Button label={daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'} color={C.ink} disabled={busy} onPress={ganti} />
            {!daftar && <Text accessibilityRole="button" onPress={reset} style={s.link}>Lupa kata sandi?</Text>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  logo: { width: 130, height: 130 },
  title: { fontSize: 34, fontWeight: '800', color: '#fff' },
  tag: { color: '#D8F0EA', marginBottom: 24 },
  card: { width: '100%', maxWidth: 420, gap: 12, padding: 20, borderRadius: 24, backgroundColor: C.bg },
  head: { fontSize: 22, fontWeight: '700', color: C.ink },
  input: { minHeight: 50, borderRadius: 12, paddingHorizontal: 14, fontSize: 16, backgroundColor: '#fff', color: C.ink },
  link: { textAlign: 'center', color: C.teal, padding: 8 },
});
