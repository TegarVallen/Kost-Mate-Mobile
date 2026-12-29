import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getOwner } from './storage';
const INIT = { name: '', geofence: true, kos: null, tab: 'uang', announcement: null };
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
export function StoreProvider({ children }) {
  const [KEY] = useState(() => 'kostmate:settings' + getOwner());
  const [data, setData] = useState(INIT);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((r) => r && setData({ ...INIT, ...JSON.parse(r) }))
      .catch(() => {}).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {}); }, [data, ready]);
  const set = useCallback((patch) => setData((d) => ({ ...d, ...patch })), []);
  const clear = useCallback(() => setData(INIT), []);
  const value = useMemo(() => ({ ...data, set, clear }), [data, set, clear]);
  return ready ? <Ctx.Provider value={value}>{children}</Ctx.Provider> : null;
}
