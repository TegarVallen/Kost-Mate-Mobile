import { Component, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from './src/Login';
import Main from './src/Main';
import { StoreProvider } from './src/store';
import { Notice } from './src/ui';

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { if (__DEV__) console.warn(e); }
  render() {
    return this.state.failed
      ? <Notice text="Aplikasi mengalami kendala." action="Muat ulang" onPress={() => this.setState({ failed: false })} />
      : this.props.children;
  }
}

export default function App() {
  const [user, setUser] = useState(null);
  return (
    <SafeAreaProvider>
      <StatusBar style={user ? 'dark' : 'light'} />
      <ErrorBoundary>{user ? <StoreProvider key={user}><Main user={user} onLogout={() => setUser(null)} /></StoreProvider> : <Login onLogin={setUser} />}</ErrorBoundary>
    </SafeAreaProvider>
  );
}
