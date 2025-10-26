import { db, sql } from '../db';
import crypto from 'crypto';
import { config } from '../config';

export interface User {
  id: string;
  phone_hash: string;
  display_name: string | null;
  avatar_url: string | null;
  insta_connected: boolean;
  created_at: Date;
}

export function hashPhoneNumber(phoneNumber: string): string {
  // Hash with salt for privacy
  return crypto
    .createHash('sha256')
    .update(config.CONTACT_HASH_SALT + phoneNumber)
    .digest('hex');
}

export async function findUserByPhoneHash(phoneHash: string): Promise<User | null> {
  const users = await db.query(sql`
    SELECT id, phone_hash, display_name, avatar_url, insta_connected, created_at
    FROM users
    WHERE phone_hash = ${phoneHash}
  `);
  
  return users[0] || null;
}

export async function createUser(phoneHash: string, displayName?: string): Promise<User> {
  const users = await db.query(sql`
    INSERT INTO users (phone_hash, display_name)
    VALUES (${phoneHash}, ${displayName || null})
    RETURNING id, phone_hash, display_name, avatar_url, insta_connected, created_at
  `);
  
  return users[0];
}

export async function findOrCreateUser(phoneNumber: string, displayName?: string): Promise<User> {
  const phoneHash = hashPhoneNumber(phoneNumber);
  
  let user = await findUserByPhoneHash(phoneHash);
  
  if (!user) {
    user = await createUser(phoneHash, displayName);
  }
  
  return user;
}