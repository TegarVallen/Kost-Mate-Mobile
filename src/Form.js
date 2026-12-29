import { useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { CATEGORIES, parseAmount, rupiah } from './money';
import { deletePhoto, isImage, keepPhoto, pickFile, takePhoto } from './photo';
import { Button, C, Chip } from './ui';

export default function Form({ onAdd }) {
  const [type, setType] = useState('keluar');
  const [category, setCategory] = useState('Makan');
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(null);
  const amount = parseAmount(text);
  const pick = (t) => { setType(t); setCategory(CATEGORIES[t][0]); };

  async function camera() {
    setError('');
    try { const uri = await takePhoto(); if (uri) setPhoto({ uri, name: 'foto.jpg' }); }
    catch (e) { setError(e.message.startsWith('Izin') ? e.message : 'Kamera tidak bisa dibuka. Coba lagi.'); }
  }

  async function attach() {
    setError('');
    try { const f = await pickFile(); if (f) setPhoto(f); }
    catch { setError('File tidak bisa dibuka. Coba lagi.'); }
  }

  async function submit() {
    if (!amount || amount > 1e12) return setError('Isi nominal yang benar, lebih dari 0.');
    setBusy(true); setError('');
    let saved = null, ok = false;
    try {
      if (photo) saved = await keepPhoto(photo.uri, photo.name);
      ok = await onAdd({ photo: saved, fileName: photo?.name, id: `${Date.now()}`, type, category, amount, note: note.trim(), date: new Date().toISOString() });
    } catch (e) { if (__DEV__) console.warn(e); }
    if (!ok) deletePhoto(saved);
    setBusy(false);
    if (ok) { setText(''); setNote(''); setPhoto(null); } else setError('Gagal menyimpan. Coba tekan Simpan lagi.');
  }

  return (
    <View style={s.box}>
      <View style={s.row}>
        <Chip label="Uang keluar" active={type === 'keluar'} onPress={() => pick('keluar')} />
        <Chip label="Uang masuk" active={type === 'masuk'} onPress={() => pick('masuk')} />
      </View>
      <TextInput style={s.input} keyboardType="number-pad" placeholder="Nominal, contoh 15000" placeholderTextColor="#8A7566" value={text} onChangeText={setText} maxLength={15} />
      {amount > 0 && <Text style={{ color: C.ink }}>{rupiah(amount)}</Text>}
      <View style={s.row}>{CATEGORIES[type].map((c) => <Chip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />)}</View>
      <TextInput style={s.input} placeholder="Keperluan (opsional)" placeholderTextColor="#8A7566" value={note} onChangeText={setNote} maxLength={60} />
      {photo && (isImage(photo.name)
        ? <Image source={{ uri: photo.uri }} style={{ height: 160, borderRadius: 12 }} />
        : <Text style={{ color: C.ink }}>📎 {photo.name}</Text>)}
      <Button label={photo ? 'Ulangi foto struk' : 'Foto struk'} color={C.ink} disabled={busy} onPress={camera} />
      <Button label="Lampirkan dokumen / file" color={C.ink} disabled={busy} onPress={attach} />
      {photo && <Button label="Hapus lampiran" color={C.red} disabled={busy} onPress={() => setPhoto(null)} />}
      {!!error && <Text accessibilityLiveRegion="polite" style={{ color: C.red }}>{error}</Text>}
      <Button label={busy ? 'Menyimpan…' : 'Simpan'} disabled={busy} onPress={submit} />
    </View>
  );
}
const s = StyleSheet.create({
  box: { gap: 10, padding: 16, borderRadius: 24, backgroundColor: C.card },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { minHeight: 48, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: C.ink },
});
