import { Stack } from 'expo-router';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="phone-input" />
        <Stack.Screen name="verify-otp" />
        <Stack.Screen name="contacts-permission" />
        <Stack.Screen name="connect-instagram" />
        <Stack.Screen name="feed" />
      </Stack>
    </AuthProvider>
  );
}