import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Home from './Home';
import Info from './Info';
import { N } from './notify';
import Place from './Place';
import Profile from './Profile';
import { useStore } from './store';
import Tasks from './Tasks';
import { C } from './ui';
const TABS = { uang: ['Uang', Home], tugas: ['Tugas', Tasks], lokasi: ['Lokasi', Place], info: ['Info', Info], profil: ['Profil', Profile] };
export default function Main(props) {
  const { tab, set } = useStore();
  useEffect(() => {
    if (!N) return;
    const open = (r) => {
      const d = r?.notification.request.content.data;
      if (d?.screen === 'info') { set({ tab: 'info', announcement: d.body }); N.clearLastNotificationResponse(); }
    };
    open(N.getLastNotificationResponse());
    const sub = N.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [set]);
  const Screen = (TABS[tab] || TABS.uang)[1];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}><Screen {...props} /></View>
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: C.line }}>
        {Object.entries(TABS).map(([k, [label]]) => (
          <Pressable key={k} accessibilityRole="tab" onPress={() => set({ tab: k })} style={{ flex: 1, padding: 14, alignItems: 'center' }}>
            <Text style={{ color: tab === k ? C.teal : C.ink, fontWeight: tab === k ? '800' : '400' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
