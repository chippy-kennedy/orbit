import { config } from '../config';

// Mock OTP storage (in production, use Redis)
const otpStore = new Map<string, { code: string; expiresAt: number }>();

export async function sendOTP(phoneNumber: string): Promise<boolean> {
  // Generate 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Store for 10 minutes
  otpStore.set(phoneNumber, {
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });
  
  console.log(`📱 OTP for ${phoneNumber}: ${code}`);
  
  // TODO: Integrate Twilio here
  // const twilio = require('twilio')(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN);
  // await twilio.verify.v2.services(config.TWILIO_VERIFY_SERVICE_SID)
  //   .verifications.create({ to: phoneNumber, channel: 'sms' });
  
  return true;
}

export async function verifyOTP(phoneNumber: string, code: string): Promise<boolean> {
  const stored = otpStore.get(phoneNumber);
  
  if (!stored) {
    return false;
  }
  
  if (Date.now() > stored.expiresAt) {
    otpStore.delete(phoneNumber);
    return false;
  }
  
  const isValid = stored.code === code;
  
  if (isValid) {
    otpStore.delete(phoneNumber);
  }
  
  return isValid;
}

export function getStoredOTP(phoneNumber: string) {
    return otpStore.get(phoneNumber);
  }  