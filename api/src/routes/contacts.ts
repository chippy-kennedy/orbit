import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';
import {
  findMatchingUsers,
  saveContactMatches,
  recordContactUpload,
  getMutualContacts,
} from '../services/contactService';

const matchSchema = z.object({
  hashes: z.array(z.string()),
});

export async function contactRoutes(server: FastifyInstance) {
  // Upload contacts and get matches
  server.post('/match', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const body = matchSchema.parse(request.body);
      
      console.log(`📇 Contact upload from user ${userId}: ${body.hashes.length} contacts`);
      
      // Find matching users
      const matches = await findMatchingUsers(body.hashes);
      
      console.log(`✅ Found ${matches.length} matches`);
      
      // Save the connections
      const matchedUserIds = matches.map(m => m.id);
      await saveContactMatches(userId, matchedUserIds);
      
      // Record the upload
      await recordContactUpload(userId, body.hashes.length);
      
      return {
        matches: matches.map(m => ({
          id: m.id,
          display_name: m.display_name,
          avatar_url: m.avatar_url,
          phone_hash: m.phone_hash,
          insta_connected: m.insta_connected,
        })),
        total_contacts: body.hashes.length,
        matched_count: matches.length,
      };
    } catch (error) {
      console.error('Contact match error:', error);
      reply.code(500).send({
        error: 'server_error',
        message: 'Failed to match contacts',
      });
    }
  });
  
  // Get current user's mutual contacts
  server.get('/mutual', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      
      const contactIds = await getMutualContacts(userId);
      
      if (contactIds.length === 0) {
        return { contacts: [] };
      }
      
      const contacts = await import('../db').then(m => m.db.query(
        m.sql`
          SELECT id, phone_hash, display_name, avatar_url, insta_connected
          FROM users
          WHERE id = ANY(${contactIds})
        `
      ));
      
      return {
        contacts: contacts.map(c => ({
          id: c.id,
          display_name: c.display_name,
          avatar_url: c.avatar_url,
          phone_hash: c.phone_hash,
          insta_connected: c.insta_connected,
        })),
      };
    } catch (error) {
      console.error('Get contacts error:', error);
      reply.code(500).send({
        error: 'server_error',
        message: 'Failed to get contacts',
      });
    }
  });
}