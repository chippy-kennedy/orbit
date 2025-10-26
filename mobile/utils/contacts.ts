import * as Contacts from 'expo-contacts';
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';

const CONTACT_HASH_SALT = 'orbit-salt-2024'; // Should match backend

// Normalize phone number to E.164 format
export function normalizePhoneNumber(phone: string): string | null {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Handle various formats
  if (cleaned.length === 10) {
    // Assume US number
    return `+1${cleaned}`;
  } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  } else if (cleaned.startsWith('+')) {
    return phone.replace(/\D/g, '').startsWith('+') ? phone : `+${cleaned}`;
  }
  
  // If already has country code
  if (cleaned.length > 10) {
    return `+${cleaned}`;
  }
  
  return null;
}

// Hash phone number on device
export async function hashPhoneNumber(phoneNumber: string): Promise<string> {
  const input = CONTACT_HASH_SALT + phoneNumber;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    input
  );
  return hash;
}

// Read and hash all contacts
export async function getHashedContacts(): Promise<string[]> {
  try {
    // Request permission
    const { status } = await Contacts.requestPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Contacts permission denied');
    }
    
    // Get all contacts
    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.PhoneNumbers],
    });
    
    console.log(`📇 Found ${data.length} contacts`);
    
    // Extract and normalize phone numbers
    const phoneNumbers = new Set<string>();
    
    for (const contact of data) {
      if (contact.phoneNumbers) {
        for (const phone of contact.phoneNumbers) {
          const normalized = normalizePhoneNumber(phone.number);
          if (normalized) {
            phoneNumbers.add(normalized);
          }
        }
      }
    }
    
    console.log(`📇 Extracted ${phoneNumbers.size} unique phone numbers`);
    
    // Hash all phone numbers
    const hashes: string[] = [];
    for (const phoneNumber of phoneNumbers) {
      const hash = await hashPhoneNumber(phoneNumber);
      hashes.push(hash);
    }
    
    console.log(`🔒 Hashed ${hashes.length} contacts`);
    
    return hashes;
  } catch (error) {
    console.error('Error getting contacts:', error);
    throw error;
  }
}