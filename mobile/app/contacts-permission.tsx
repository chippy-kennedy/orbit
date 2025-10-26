import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { getHashedContacts } from '../utils/contacts';
import { api } from '../utils/api';

export default function ContactsPermissionScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleAllow = async () => {
    setIsLoading(true);
    try {
      console.log('📇 Getting contacts...');
      const hashes = await getHashedContacts();
      
      console.log('📤 Uploading hashes to server...');
      const result = await api.uploadContacts(hashes);
      
      console.log('✅ Match result:', result);
      
      Alert.alert(
        'Contacts Synced!',
        `Found ${result.matched_count} friends already on Orbit`,
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/connect-instagram'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Contact sync error:', error);
      Alert.alert(
        'Error',
        error.message === 'Contacts permission denied'
          ? 'Orbit needs contacts access to find your friends'
          : 'Failed to sync contacts. You can try again later.'
      );
      // Still allow continuing
      router.replace('/connect-instagram');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    router.replace('/connect-instagram');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>📇</Text>
        <Text style={styles.title}>Find Your Friends</Text>
        <Text style={styles.subtitle}>
          Orbit uses your contacts to help you find friends who are already on the app.
        </Text>

        <View style={styles.privacyBox}>
          <Text style={styles.privacyTitle}>🔒 Privacy First</Text>
          <View style={styles.privacyItems}>
            <PrivacyItem text="Contacts hashed on your device" />
            <PrivacyItem text="Only hashes sent to server" />
            <PrivacyItem text="We never see phone numbers" />
            <PrivacyItem text="No contacts stored" />
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={styles.allowButton}
          onPress={handleAllow}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.allowButtonText}>Allow Access</Text>
          )}
        </Pressable>

        <Pressable style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </Pressable>
      </View>
    </View>
  );
}

function PrivacyItem({ text }: { text: string }) {
  return (
    <View style={styles.privacyItem}>
      <Text style={styles.privacyCheck}>✓</Text>
      <Text style={styles.privacyText}>{text}</Text>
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
    paddingTop: 60,
  },
  icon: {
    fontSize: 60,
    textAlign: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  privacyBox: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 12,
  },
  privacyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  privacyItems: {
    gap: 12,
  },
  privacyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  privacyCheck: {
    fontSize: 16,
    color: '#4CAF50',
  },
  privacyText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  footer: {
    gap: 12,
  },
  allowButton: {
    backgroundColor: '#000',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  allowButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    padding: 18,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 16,
  },
});