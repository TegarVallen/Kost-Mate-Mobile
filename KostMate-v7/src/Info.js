import { useEffect, useState } from 'react';
import { Alert, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { N, getToken, sendPush } from './notify';
import { cancel, loadReminders, nextDate, parse, saveReminders, schedule } from './reminder';
import { useStore } from './store';
import { Button, C, ui } from './ui';
const EMPTY = { id: null, title: '', date: '', time: '08:00', monthly: true };
const two = (n) => String(n).padStart(2, '0');

export default function Info() {
  const { announcement, set } = useStore();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (patch) => setForm((f) => ({ ...f, ...patch }));
  const run = async (job) => { setBusy(true); try { await job(); } catch (e) { Alert.alert('KostMate', e.message); } setBusy(false); };
  useEffect(() => { loadReminders().then(setList).catch(() => setList([])); }, []);
  const keep = async (next) => { await saveReminders(next); setList(next); };

  const submit = () => run(async () => {
    const r = parse(form.title, form.date, form.time, form.monthly);
    const old = list.find((x) => x.id === form.id);
    const noteId = await schedule(r);
    await cancel(old?.noteId);
    const item = { ...r, id: old?.id || String(Date.now()), noteId };
    await keep(old ? list.map((x) => (x.id === old.id ? item : x)) : [...list, item]);
    setForm(EMPTY);
    if (!N) Alert.alert('Tersimpan', 'Notifikasi pengingat hanya berbunyi di APK, tidak di Expo Go Android.');
  });
  const edit = (r) => setForm({ id: r.id, title: r.title, monthly: r.monthly, time: `${two(r.hour)}:${two(r.minute)}`, date: r.monthly ? String(r.day) : `${two(r.day)}-${two(r.month)}-${r.year}` });
  const remove = (r) => Alert.alert('Hapus pengingat?', r.title, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: () => run(async () => { await cancel(r.noteId); await keep(list.filter((x) => x.id !== r.id)); if (form.id === r.id) setForm(EMPTY); }) },
  ]);

  if (announcement) return (
    <ScrollView contentContainerStyle={ui.page}>
      <Text style={ui.title}>Detail Pengumuman</Text><Text>{announcement}</Text>
      <Button label="Kembali" onPress={() => set({ announcement: null })} />
    </ScrollView>
  );
  const sorted = [...(list || [])].sort((a, b) => nextDate(a) - nextDate(b));
  const message = sorted.find((r) => nextDate(r) > new Date())?.title || 'Cek pengingat KostMate.';
  return (
    <ScrollView contentContainerStyle={ui.page} keyboardShouldPersistTaps="handled">
      <Text style={ui.title}>Pengingat</Text>
      <TextInput style={ui.input} placeholder="Contoh: Bayar kos" value={form.title} onChangeText={(title) => change({ title })} maxLength={60} />
      <View style={ui.line}><Text>Ulangi tiap bulan</Text><Switch value={form.monthly} onValueChange={(monthly) => change({ monthly, date: '' })} /></View>
      <TextInput style={ui.input} placeholder={form.monthly ? 'Tanggal (1–28)' : 'Tanggal (HH-BB-TTTT)'} keyboardType="numbers-and-punctuation" value={form.date} onChangeText={(date) => change({ date })} />
      <TextInput style={ui.input} placeholder="Jam (08:00)" keyboardType="numbers-and-punctuation" value={form.time} onChangeText={(time) => change({ time })} />
      <Button label={form.id ? 'Simpan perubahan' : '+ Tambah pengingat'} disabled={busy || !list} onPress={submit} />
      {form.id && <Button label="Batal ubah" color={C.ink} onPress={() => setForm(EMPTY)} />}
      {list && !list.length && <Text>Belum ada pengingat.</Text>}
      {sorted.map((r) => {
        const next = nextDate(r);
        const days = Math.round((new Date(next).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
        return (
          <View key={r.id} style={ui.row}>
            <Text style={{ fontWeight: '700' }}>{r.title}</Text>
            <Text>{next.toLocaleDateString('id-ID')} {two(r.hour)}:{two(r.minute)} · {r.monthly ? 'bulanan · ' : ''}{next <= new Date() ? 'sudah lewat' : days === 0 ? 'hari ini' : `${days} hari lagi`}</Text>
            <View style={{ flexDirection: 'row', gap: 24, paddingTop: 8 }}>
              <Text style={{ color: C.teal }} onPress={() => !busy && edit(r)}>Ubah</Text>
              <Text style={{ color: C.red }} onPress={() => !busy && remove(r)}>Hapus</Text>
            </View>
          </View>
        );
      })}
      <Text style={ui.title}>Push notification</Text>
      <Button label="1. Daftarkan perangkat" disabled={busy} onPress={() => run(async () => setToken(await getToken()))} />
      {!!token && <Text selectable>{token}</Text>}
      <Button label="2. Kirim push" disabled={busy || !token} onPress={() => run(() => sendPush(token, 'Pengingat KostMate', message))} />
    </ScrollView>
  );
}
