import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../utils/api';
import { API_BASE_URL } from '../utils/api';

export default function PhoneInputScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const formatPhoneNumber = (text: string) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    
    // Format as +1 (XXX) XXX-XXXX
    if (cleaned.length <= 1) return `+${cleaned}`;
    if (cleaned.length <= 4) return `+${cleaned.slice(0, 1)} (${cleaned.slice(1)}`;
    if (cleaned.length <= 7) return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4)}`;
    return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 11)}`;
  };

  const getNormalizedPhone = (formatted: string) => {
    // Convert to E.164 format: +1XXXXXXXXXX
    const digits = formatted.replace(/\D/g, '');
    return `+${digits}`;
  };

  const handleContinue = async () => {
    console.log('=== BUTTON PRESSED ===');
    console.log('Phone number:', phoneNumber);
    
    const normalized = getNormalizedPhone(phoneNumber);
    console.log('Normalized:', normalized);
    
    if (normalized.length < 12) {
      console.log('Invalid length:', normalized.length);
      Alert.alert('Invalid Phone', 'Please enter a valid phone number');
      return;
    }
  
    setIsLoading(true);
    console.log('Starting API call to:', API_BASE_URL); // You'll need to import API_BASE_URL
    
    try {
      console.log('Calling sendOTP...');
      const result = await api.startPhoneVerification(normalized);
      console.log('API Response:', result);
      
      router.push({
        pathname: '/verify-otp',
        params: { phoneNumber: normalized },
      });
    } catch (error: any) {
      console.error('=== ERROR ===', error);
      Alert.alert('Error', error.message || 'Failed to send code');
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Enter your phone number</Text>
        <Text style={styles.subtitle}>
          We'll send you a verification code
        </Text>

        <TextInput
          style={styles.input}
          value={phoneNumber}
          onChangeText={(text) => setPhoneNumber(formatPhoneNumber(text))}
          placeholder="+1 (555) 123-4567"
          keyboardType="phone-pad"
          autoFocus
          maxLength={18}
        />
      </View>

      <Pressable
        style={[styles.button, (!phoneNumber || isLoading) && styles.buttonDisabled]}
        onPress={handleContinue}
        disabled={!phoneNumber || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Continue</Text>
        )}
      </Pressable>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
  },
  input: {
    fontSize: 24,
    padding: 16,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 12,
  },
  button: {
    backgroundColor: '#000',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});