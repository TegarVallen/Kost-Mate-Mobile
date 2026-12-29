import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOwner } from './storage';
import { Button, C, ui } from './ui';
const URL = 'https://jsonplaceholder.typicode.com/todos';
async function api(path = '', options = {}) {
  const res = await fetch(URL + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
export default function Tasks() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ctrl = useRef(null);
  const [key] = useState(() => 'kostmate:tasks' + getOwner());
  const load = useCallback(async (fromServer) => {
    ctrl.current?.abort();
    const c = (ctrl.current = new AbortController());
    setLoading(true); setError('');
    try {
      const raw = await AsyncStorage.getItem(key);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && !fromServer) setItems(saved);
      else {
        const server = await api('?_limit=10', { signal: c.signal });
        const next = [...(saved || []).filter((x) => x.local), ...server];
        await AsyncStorage.setItem(key, JSON.stringify(next));
        setItems(next);
      }
    }
    catch { if (!c.signal.aborted) setError('Gagal mengambil tugas. Periksa internet.'); }
    if (!c.signal.aborted) setLoading(false);
  }, [key]);
  useEffect(() => { load(); return () => ctrl.current?.abort(); }, [load]);

  async function run(job) {
    setBusy(true); setError('');
    try { await job(); } catch { setError('Permintaan gagal.'); Alert.alert('Gagal', 'Periksa internet lalu coba lagi.'); }
    setBusy(false);
  }
  const keep = async (next) => { await AsyncStorage.setItem(key, JSON.stringify(next)); setItems(next); };
  const remove = (t) => Alert.alert('Hapus tugas?', t.title, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: () => run(async () => {
      await api(`/${t.local ? 1 : t.id}`, { method: 'DELETE' });
      await keep(items.filter((x) => x.id !== t.id));
    }) },
  ]);
  const add = () => text.trim() && run(async () => {
    const t = await api('', { method: 'POST', body: JSON.stringify({ title: text.trim(), completed: false }) });
    await keep([{ ...t, id: Date.now(), local: true }, ...items]); setText('');
  });
  // API simulasi tidak menyimpan data baru, jadi PATCH tugas lokal diarahkan ke id 1.
  const toggle = (t) => run(async () => {
    await api(`/${t.local ? 1 : t.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !t.completed }) });
    await keep(items.map((x) => (x.id === t.id ? { ...x, completed: !t.completed } : x)));
  });
  return (
    <View style={ui.page}>
      <Text style={ui.title}>Tugas Kos</Text>
      <TextInput style={ui.input} placeholder="Tugas baru" value={text} onChangeText={setText} />
      <Button label="+ Tambah" disabled={busy || loading} onPress={add} />
      <Button label="Muat ulang" color={C.ink} disabled={busy || loading} onPress={() => load(true)} />
      {!!error && <Text style={{ color: C.red }}>{error}</Text>}
      {loading ? <ActivityIndicator size="large" color={C.teal} /> : (
        <FlatList style={{ flex: 1 }} keyboardShouldPersistTaps="handled" data={items} keyExtractor={(t) => String(t.id)} ListEmptyComponent={<Text>Belum ada tugas.</Text>}
          renderItem={({ item }) => (
            <View style={[ui.line, ui.row]}>
              <Text style={{ flex: 1, color: C.ink }} onPress={() => !busy && toggle(item)}>{item.completed ? '☑' : '☐'}  {item.title}</Text>
              <Button label="Hapus" color={C.red} disabled={busy} onPress={() => remove(item)} />
            </View>
          )} />
      )}
    </View>
  );
}
