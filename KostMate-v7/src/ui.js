import { Pressable, StyleSheet, Text, View } from 'react-native';
export const C = { bg: '#FFF6E4', ink: '#3A2418', teal: '#0F6F63', red: '#B9382A', card: '#FFFFFF', line: '#E6D3B3' };

export function Button({ label, onPress, color = C.teal, disabled }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: color, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 }]}>
      <Text style={s.btnText}>{label}</Text>
    </Pressable>
  );
}
export function Chip({ label, active, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[s.chip, active && s.chipOn]}>
      <Text style={{ color: active ? '#fff' : C.ink }}>{label}</Text>
    </Pressable>
  );
}
export function Notice({ text, action, onPress }) {
  return (
    <View style={s.notice}>
      <Text style={s.noticeText}>{text}</Text>
      {action && <Button label={action} onPress={onPress} />}
    </View>
  );
}
const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: 12, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  notice: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, backgroundColor: C.bg },
  noticeText: { color: C.ink, textAlign: 'center', fontSize: 16 },
});
export const ui = StyleSheet.create({
  page: { flexGrow: 1, width: '100%', maxWidth: 720, alignSelf: 'center', padding: 16, gap: 10 },
  title: { fontSize: 24, fontWeight: '800', color: C.ink },
  input: { minHeight: 48, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, backgroundColor: C.card, color: C.ink },
  row: { paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line, color: C.ink },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
