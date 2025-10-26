import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../utils/api';

export default function ConnectInstagramScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      // For now, use a mock code
      // TODO: Real Instagram OAuth flow with WebView
      const mockCode = 'mock_oauth_code_' + Date.now();
      
      const result = await api.connectInstagram(mockCode);
      console.log('Instagram connected:', result);
      
      Alert.alert(
        'Connected!',
        `Successfully connected Instagram account`,
        [{ text: 'Continue', onPress: () => router.replace('/feed') }]
      );
    } catch (error: any) {
      console.error('Instagram connect error:', error);
      Alert.alert('Error', error.message || 'Failed to connect Instagram');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    router.replace('/feed');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>📸</Text>
        <Text style={styles.title}>Connect Instagram</Text>
        <Text style={styles.subtitle}>
          Mirror your Instagram photos to share with your contacts. Only your photos will be visible—no one else's content.
        </Text>

        <View style={styles.features}>
          <FeatureItem text="Only your own photos" />
          <FeatureItem text="Chronological feed" />
          <FeatureItem text="Privacy first" />
          <FeatureItem text="No reels or stories" />
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={styles.connectButton}
          onPress={handleConnect}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.connectButtonText}>Connect Instagram</Text>
          )}
        </Pressable>

        <Pressable style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </Pressable>
      </View>
    </View>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureCheck}>✓</Text>
      <Text style={styles.featureText}>{text}</Text>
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
  features: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureCheck: {
    fontSize: 20,
    color: '#4CAF50',
  },
  featureText: {
    fontSize: 16,
    color: '#333',
  },
  footer: {
    gap: 12,
  },
  connectButton: {
    backgroundColor: '#000',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  connectButtonText: {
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