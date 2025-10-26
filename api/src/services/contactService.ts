import { db, sql } from '../db';
import crypto from 'crypto';
import { config } from '../config';

export function hashPhoneNumber(phoneNumber: string): string {
  return crypto
    .createHash('sha256')
    .update(config.CONTACT_HASH_SALT + phoneNumber)
    .digest('hex');
}

export async function findMatchingUsers(phoneHashes: string[]) {
  if (phoneHashes.length === 0) return [];
  
  const users = await db.query(sql`
    SELECT id, phone_hash, display_name, avatar_url, insta_connected
    FROM users
    WHERE phone_hash = ANY(${phoneHashes})
  `);
  
  return users;
}

export async function saveContactMatches(userId: string, matchedUserIds: string[]) {
  // Delete old matches first
  await db.query(sql`
    DELETE FROM contact_matches
    WHERE user_id = ${userId}
  `);
  
  // Insert new matches
  for (const matchUserId of matchedUserIds) {
    if (matchUserId === userId) continue; // Skip self
    
    await db.query(sql`
      INSERT INTO contact_matches (user_id, match_user_id)
      VALUES (${userId}, ${matchUserId})
      ON CONFLICT (user_id, match_user_id) DO NOTHING
    `);
  }
  
  console.log(`✅ Saved ${matchedUserIds.length} contact matches for user ${userId}`);
}

export async function recordContactUpload(userId: string, count: number) {
  await db.query(sql`
    INSERT INTO contact_uploads (user_id, uploaded_count)
    VALUES (${userId}, ${count})
  `);
}

// Get mutual contacts for a user
export async function getMutualContacts(userId: string): Promise<string[]> {
  const matches = await db.query(sql`
    SELECT match_user_id
    FROM contact_matches
    WHERE user_id = ${userId}
  `);
  
  return matches.map(m => m.match_user_id);
}

// Get contacts of contacts (2nd degree)
export async function getContactsOfContacts(userId: string): Promise<string[]> {
  const directContacts = await getMutualContacts(userId);
  
  if (directContacts.length === 0) return [];
  
  // Get contacts of your contacts
  const secondDegree = await db.query(sql`
    SELECT DISTINCT match_user_id
    FROM contact_matches
    WHERE user_id = ANY(${directContacts})
      AND match_user_id != ${userId}
  `);
  
  return secondDegree.map(m => m.match_user_id);
}

// Get full network (1st + 2nd degree)
export async function getFullNetwork(userId: string): Promise<string[]> {
  const firstDegree = await getMutualContacts(userId);
  const secondDegree = await getContactsOfContacts(userId);
  
  // Combine and deduplicate
  const network = new Set([...firstDegree, ...secondDegree]);
  return Array.from(network);
}

// Check if two users are mutually connected
export async function areMutualContacts(userId1: string, userId2: string): Promise<boolean> {
  const result = await db.query(sql`
    SELECT 1 FROM contact_matches
    WHERE (user_id = ${userId1} AND match_user_id = ${userId2})
       OR (user_id = ${userId2} AND match_user_id = ${userId1})
    LIMIT 1
  `);
  
  return result.length > 0;
}