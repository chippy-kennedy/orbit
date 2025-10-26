import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import {
  exchangeCodeForToken,
  getUserProfile,
  connectInstagramAccount,
  syncUserMedia,
  disconnectInstagram,
} from '../services/instagramService';

const exchangeSchema = z.object({
  code: z.string(),
});

export async function instagramRoutes(server: FastifyInstance) {
  // Exchange OAuth code
  server.post('/exchange', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const body = exchangeSchema.parse(request.body);
      const userId = (request.user as any).userId;
      
      console.log('Instagram OAuth exchange for user:', userId);
      
      // Exchange code for token
      const tokenData = await exchangeCodeForToken(body.code, 'mock_redirect');
      
      // Get user profile
      const profile = await getUserProfile(tokenData.access_token);
      
      // Save connection
      await connectInstagramAccount(userId, tokenData.access_token, tokenData.user_id);
      
      // Sync initial media
      await syncUserMedia(userId, tokenData.access_token);
      
      return {
        insta_connected: true,
        username: profile.username,
        last_sync_at: new Date().toISOString(),
      };
    } catch (error: any) {
      console.error('Instagram exchange error:', error);
      reply.code(400).send({
        error: 'oauth_error',
        message: error.message || 'Failed to connect Instagram',
      });
    }
  });
  
  // Disconnect Instagram
  server.post('/disconnect', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      await disconnectInstagram(userId);
      
      return {
        insta_connected: false,
      };
    } catch (error: any) {
      reply.code(500).send({
        error: 'server_error',
        message: 'Failed to disconnect Instagram',
      });
    }
  });
  
  // Manual sync trigger
  server.post('/sync', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      
      // Get user's access token
      const users = await import('../db').then(m => m.db.query(
        m.sql`SELECT insta_access_token FROM users WHERE id = ${userId}`
      ));
      
      if (!users[0]?.insta_access_token) {
        return reply.code(400).send({
          error: 'not_connected',
          message: 'Instagram not connected',
        });
      }
      
      await syncUserMedia(userId, users[0].insta_access_token);
      
      return {
        success: true,
        synced_at: new Date().toISOString(),
      };
    } catch (error: any) {
      reply.code(500).send({
        error: 'sync_error',
        message: 'Failed to sync Instagram posts',
      });
    }
  });
}