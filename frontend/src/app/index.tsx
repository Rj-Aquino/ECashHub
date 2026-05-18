import { Redirect } from 'expo-router';

// ============================================================
// Root Entry Point — redirect to Login
// ============================================================
// Always sends the user to the auth flow on app start.
// Once backend auth is wired, replace this with a token check:
//   const token = await SecureStore.getItemAsync('authToken');
//   return token ? <Redirect href="/(tabs)/home" /> : <Redirect href="/(auth)/login" />;
// ============================================================

export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
