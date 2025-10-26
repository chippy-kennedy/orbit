import { db, sql } from '../db';
import { config } from '../config';

export interface InstagramMedia {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp: string;
  permalink: string;
}

export interface InstagramProfile {
  id: string;
  username: string;
  media_count: number;
}

// Exchange OAuth code for access token
export async function exchangeCodeForToken(code: string, redirectUri: string) {
  // TODO: Real Instagram API call
  // const response = await fetch('https://api.instagram.com/oauth/access_token', {
  //   method: 'POST',
  //   body: new URLSearchParams({
  //     client_id: config.INSTAGRAM_CLIENT_ID,
  //     client_secret: config.INSTAGRAM_CLIENT_SECRET,
  //     grant_type: 'authorization_code',
  //     redirect_uri: redirectUri,
  //     code,
  //   }),
  // });
  
  // Mock response for development
  return {
    access_token: 'mock_access_token_' + Date.now(),
    user_id: 'mock_instagram_user_' + Math.random().toString(36).substr(2, 9),
  };
}

// Get user profile
export async function getUserProfile(accessToken: string): Promise<InstagramProfile> {
  // TODO: Real Instagram API call
  // const response = await fetch(
  //   `https://graph.instagram.com/me?fields=id,username,media_count&access_token=${accessToken}`
  // );
  
  // Mock response
  return {
    id: 'mock_ig_user_123',
    username: 'test_user',
    media_count: 42,
  };
}

// Get user's media
export async function getUserMedia(accessToken: string, limit = 25): Promise<InstagramMedia[]> {
  // TODO: Real Instagram API call
  // const response = await fetch(
  //   `https://graph.instagram.com/me/media?fields=id,media_type,media_url,thumbnail_url,caption,timestamp,permalink&limit=${limit}&access_token=${accessToken}`
  // );
  
  // Mock response with sample photos
  return [
    {
      id: 'mock_media_1',
      media_type: 'IMAGE',
      media_url: 'https://picsum.photos/1080/1080?random=1',
      caption: 'Beautiful sunset 🌅',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      permalink: 'https://instagram.com/p/mock1',
    },
    {
      id: 'mock_media_2',
      media_type: 'IMAGE',
      media_url: 'https://picsum.photos/1080/1080?random=2',
      caption: 'Coffee time ☕',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      permalink: 'https://instagram.com/p/mock2',
    },
    {
      id: 'mock_media_3',
      media_type: 'IMAGE',
      media_url: 'https://picsum.photos/1080/1080?random=3',
      caption: 'Weekend vibes ✨',
      timestamp: new Date(Date.now() - 259200000).toISOString(),
      permalink: 'https://instagram.com/p/mock3',
    },
  ];
}

// Save Instagram connection for user
export async function connectInstagramAccount(
  userId: string,
  accessToken: string,
  instagramUserId: string
) {
  await db.query(sql`
    UPDATE users
    SET 
      insta_connected = TRUE,
      insta_user_id = ${instagramUserId},
      insta_access_token = ${accessToken},
      insta_token_expires_at = ${new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)}, -- 60 days
      updated_at = NOW()
    WHERE id = ${userId}
  `);
}

// Sync user's Instagram media to posts table
export async function syncUserMedia(userId: string, accessToken: string) {
  const media = await getUserMedia(accessToken);
  
  for (const item of media) {
    // Only sync images for now
    if (item.media_type !== 'IMAGE') continue;
    
    // Check if post already exists
    const existing = await db.query(sql`
      SELECT id FROM posts
      WHERE user_id = ${userId} AND external_id = ${item.id}
    `);
    
    if (existing.length > 0) continue;
    
    // Insert new post
    await db.query(sql`
      INSERT INTO posts (user_id, source, external_id, media_url, caption, taken_at)
      VALUES (
        ${userId},
        'instagram',
        ${item.id},
        ${item.media_url},
        ${item.caption || null},
        ${new Date(item.timestamp)}
      )
    `);
  }
  
  console.log(`✅ Synced ${media.length} Instagram posts for user ${userId}`);
}

// Disconnect Instagram
export async function disconnectInstagram(userId: string) {
  await db.query(sql`
    UPDATE users
    SET 
      insta_connected = FALSE,
      insta_user_id = NULL,
      insta_access_token = NULL,
      insta_token_expires_at = NULL,
      updated_at = NOW()
    WHERE id = ${userId}
  `);
  
  // Delete all Instagram posts
  await db.query(sql`
    DELETE FROM posts
    WHERE user_id = ${userId} AND source = 'instagram'
  `);
}