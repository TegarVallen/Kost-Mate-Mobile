import { ScrollView, Text, TextInput } from 'react-native';
import { useStore } from './store';
import { Button, C, ui } from './ui';
export default function Profile({ user, onLogout }) {
  const { name, set } = useStore();
  return (
    <ScrollView contentContainerStyle={ui.page} keyboardShouldPersistTaps="handled">
      <Text style={ui.title}>Profil</Text>
      <Text>Nama tampilan</Text>
      <TextInput style={ui.input} value={name} placeholder={user} maxLength={30} onChangeText={(v) => set({ name: v })} />
      <Text>Akun: {user}. Tersimpan otomatis.</Text>
      <Button label="Keluar" color={C.red} onPress={onLogout} />
    </ScrollView>
  );
}
