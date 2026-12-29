import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, ScrollView, Switch, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { notify } from './notify';
import { useStore } from './store';
import { Button, C, ui } from './ui';
const RADIUS = 100;
function meters(a, b) {
  const r = Math.PI / 180;
  const h = Math.sin((b.latitude - a.latitude) * r / 2) ** 2 + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin((b.longitude - a.longitude) * r / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}
const map = (p, kos) => `<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><body style="margin:0"><div id="m" style="height:100vh"></div><script>var m=L.map('m').setView([${p.latitude},${p.longitude}],17);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(m);L.marker([${p.latitude},${p.longitude}]).addTo(m);${kos ? `L.circle([${kos.latitude},${kos.longitude}],{radius:${RADIUS}}).addTo(m);` : ''}</script>`;

export default function Place() {
  const { kos, geofence, set } = useStore();
  const [pos, setPos] = useState(null);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [retry, setRetry] = useState(0);
  const [denied, setDenied] = useState(false);
  const was = useRef(null);
  async function izinkan() {
    const p = await Location.requestForegroundPermissionsAsync();
    if (p.granted) setRetry((n) => n + 1);
    else if (!p.canAskAgain) Linking.openSettings();
  }
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  // Hemat baterai: akurasi sedang, update tiap 20 m, berhenti saat di background.
  useEffect(() => {
    if (!active) return;
    let sub, dead = false;
    (async () => {
      try {
        let p = await Location.getForegroundPermissionsAsync();
        if (p.status === 'undetermined') p = await Location.requestForegroundPermissionsAsync();
        setDenied(!p.granted);
        if (!p.granted) return setError('Lokasi belum diizinkan.');
        setError('');
        const s = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 20, timeInterval: 10000 }, (l) => setPos(l.coords));
        if (dead) s.remove(); else sub = s;
      } catch { setError('GPS tidak bisa dibaca. Nyalakan lokasi.'); }
    })();
    return () => { dead = true; sub?.remove(); };
  }, [active, retry]);
  useEffect(() => {
    if (!pos) return;
    let dead = false;
    Location.reverseGeocodeAsync(pos).then(([a]) => !dead && a && setAddress(a.formattedAddress || [a.street, a.district, a.city].filter(Boolean).join(', ')))
      .catch(() => !dead && setAddress('Alamat tidak tersedia.'));
    return () => { dead = true; };
  }, [pos]);
  const inside = pos && kos ? meters(pos, kos) <= RADIUS : null;
  useEffect(() => {
    if (inside === null || !geofence) return;
    if (inside && was.current === false) notify('Sampai di kos', 'Jangan lupa catat pengeluaran hari ini.');
    was.current = inside;
  }, [inside, geofence]);
  return (
    <ScrollView contentContainerStyle={ui.page}>
      <Text style={ui.title}>Lokasi</Text>
      {!!error && <Text style={{ color: C.red }}>{error}</Text>}
      <Text>Izin lokasi: {denied ? 'BELUM diizinkan' : pos ? 'Diizinkan ✓' : 'memeriksa…'}</Text>
      <Button label={denied ? 'Izinkan lokasi' : 'Atur izin lokasi'} onPress={denied ? izinkan : () => Linking.openSettings()} />
      {pos ? (
        <>
          <View style={{ height: 280 }}><WebView originWhitelist={['*']} source={{ html: map(pos, kos), baseUrl: 'https://kostmate.app' }} /></View>
          <Text>Lat {pos.latitude.toFixed(5)}, Lng {pos.longitude.toFixed(5)}</Text>
          <Text>{address || 'Mencari alamat…'}</Text>
          <Text style={{ fontWeight: '700' }}>{inside === null ? 'Area kos belum diatur' : inside ? 'Di dalam area kos ✓' : 'Di luar area kos'}</Text>
          <Button label="Jadikan posisi ini kos" onPress={() => { was.current = null; set({ kos: { latitude: pos.latitude, longitude: pos.longitude } }); }} />
        </>
      ) : !error && <Text>Mencari posisi…</Text>}
      <View style={ui.line}><Text>Notifikasi saat masuk area (100 m)</Text><Switch value={geofence} onValueChange={(v) => set({ geofence: v })} /></View>
    </ScrollView>
  );
}
