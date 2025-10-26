import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.content}>
        <Text style={styles.logo}>📸</Text>
        <Text style={styles.title}>Orbit</Text>
        <Text style={styles.subtitle}>
          Photos from people you actually know.
        </Text>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={styles.button}
          onPress={() => router.push('/phone-input')}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </Pressable>
        
        <Text style={styles.privacy}>
          We hash your contacts on your device for privacy.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  footer: {
    gap: 16,
  },
  button: {
    backgroundColor: '#000',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  privacy: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});