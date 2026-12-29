import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Modal, KeyboardAvoidingView, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Form from './Form';
import { rupiah, summarize } from './money';
import * as Sharing from 'expo-sharing';
import { deletePhoto, isImage } from './photo';
import { load, save } from './storage';
import { useStore } from './store';
import { C, Notice } from './ui';

export default function Home({ user }) {
  const { name } = useStore();
  const itemsRef = useRef([]);
  const [preview, setPreview] = useState(null);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const { width } = useWindowDimensions();

  const refresh = useCallback(async () => {
    setStatus('loading');
    try { setItems(await load()); setStatus('ready'); }
    catch (e) { if (__DEV__) console.warn(e); setStatus('error'); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  itemsRef.current = items;
  const sum = useMemo(() => summarize(items), [items]);

  async function update(next) {
    try { await save(next); setItems(next); return true; }
    catch (e) { if (__DEV__) console.warn(e); return false; }
  }
  const remove = useCallback((id) => Alert.alert('Hapus catatan?', 'Catatan ini tidak bisa dikembalikan.', [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: async () => {
      const list = itemsRef.current;
      if (await update(list.filter((t) => t.id !== id))) deletePhoto(list.find((t) => t.id === id)?.photo);
      else Alert.alert('Gagal menghapus', 'Coba lagi.');
    } },
  ]), []);
  const open = useCallback(async (item) => {
    if (isImage(item.fileName || item.photo)) return setPreview(item.photo);
    try { await Sharing.shareAsync(item.photo); }
    catch { Alert.alert('File tidak bisa dibuka'); }
  }, []);
  const renderItem = useCallback(({ item }) => <Row item={item} onOpen={open} onRemove={remove} />, [open, remove]);

  if (status === 'loading') return <ActivityIndicator style={{ flex: 1 }} size="large" color={C.teal} />;
  if (status === 'error') return <Notice text="Catatan tidak bisa dibaca. Data Anda belum diubah." action="Coba lagi" onPress={refresh} />;

  const header = (
    <View style={{ gap: 12, marginBottom: 12 }}>
      <View style={s.top}>
        <Text style={s.title} numberOfLines={1}>Halo, {name || user}</Text>
      </View>
      <View style={s.balance}>
        <Text style={s.white}>Sisa uang</Text>
        <Text style={s.big} adjustsFontSizeToFit numberOfLines={1}>{rupiah(sum.saldo)}</Text>
        <Text style={s.white}>Masuk {rupiah(sum.masuk)}   Keluar {rupiah(sum.keluar)}</Text>
        {sum.top[0] && <Text style={s.white}>Paling boros: {sum.top[0][0]}, {rupiah(sum.top[0][1])}</Text>}
      </View>
      <Form onAdd={(t) => update([t, ...items])} />
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <FlatList
          data={items} keyExtractor={(t) => t.id} keyboardShouldPersistTaps="handled"
          contentContainerStyle={[s.list, { padding: width >= 768 ? 32 : 16 }]}
          ListHeaderComponent={header}
          ListEmptyComponent={<Text style={s.empty}>Belum ada catatan. Simpan uang masuk atau keluar pertamamu.</Text>}
          renderItem={renderItem} initialNumToRender={8} windowSize={7}
          ListFooterComponent={items.length ? <Text style={s.empty}>Tekan lama catatan untuk menghapus.</Text> : null}
        />
      </KeyboardAvoidingView>
      <Modal visible={!!preview} transparent onRequestClose={() => setPreview(null)}>
        <Pressable style={s.modal} onPress={() => setPreview(null)} accessibilityLabel="Tutup foto">
          {preview && <Image source={{ uri: preview }} style={{ flex: 1 }} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </View>
  );
}
const Row = memo(function Row({ item, onOpen, onRemove }) {
  return (
    <Pressable onPress={() => item.photo && onOpen(item)} onLongPress={() => onRemove(item.id)} style={s.item} accessibilityHint="Tekan lama untuk menghapus">
              {item.photo && (isImage(item.fileName || item.photo)
          ? <Image source={{ uri: item.photo }} style={s.thumb} />
          : <Text style={{ fontSize: 28 }}>📎</Text>)}
              <View style={{ flex: 1 }}>
                <Text style={s.cat}>{item.category}</Text>
                <Text style={s.sub}>{item.note || new Date(item.date).toLocaleDateString('id-ID')}</Text>
              </View>
              <Text style={{ fontWeight: '700', color: item.type === 'masuk' ? C.teal : C.red }}>
                {item.type === 'masuk' ? '+' : '-'}{rupiah(item.amount)}
              </Text>
            </Pressable>
  );
});
const s = StyleSheet.create({
  list: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logout: { color: C.teal, fontWeight: '700', padding: 12 },
  thumb: { width: 48, height: 48, borderRadius: 10 },
  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', padding: 24 },
  title: { flex: 1, fontSize: 24, fontWeight: '800', color: C.ink },
  balance: { backgroundColor: C.teal, borderRadius: 24, padding: 20, gap: 4 },
  white: { color: '#fff' },
  big: { color: '#fff', fontSize: 40, fontWeight: '800' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line },
  cat: { fontSize: 16, fontWeight: '600', color: C.ink },
  sub: { color: '#7A6558' },
  empty: { textAlign: 'center', color: '#7A6558', paddingVertical: 20 },
});
