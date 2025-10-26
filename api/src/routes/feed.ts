import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { db, sql } from '../db';
import { getFullNetwork } from '../services/contactService';


export async function feedRoutes(server: FastifyInstance) {
  server.get('/', {
    preHandler: authenticate,
  }, async (request, reply) => {
    try {
      const userId = (request.user as any).userId;
      const { cursor, limit = 20 } = request.query as { cursor?: string; limit?: number };

      // Get user's full network (1st and 2nd degree contacts)
      const networkUserIds = await getFullNetwork(userId);

      console.log(`📱 Feed for user ${userId}: network size = ${networkUserIds.length}`);

      // If no network, return empty feed
      if (networkUserIds.length === 0) {
        return {
          items: [],
          next_cursor: null,
          network_size: 0,
        };
      }
      
      // For MVP: get posts from ALL users (later we'll filter by mutual contacts)
      // TODO: Add mutual contact filtering
       // FOR TESTING: Show ALL posts including your own
      // TODO: In production, filter by mutual contacts only (WHERE p.user_id != ${userId})

      let query = sql`
        SELECT 
          p.id,
          p.source,
          p.media_url,
          p.caption,
          p.taken_at,
          p.created_at,
          u.id as user_id,
          u.display_name,
          u.avatar_url,
          u.phone_hash
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE p.user_id = ANY(${networkUserIds})
        ORDER BY p.taken_at DESC
        LIMIT ${limit}
      `;
      
      if (cursor) {
        const cursorDate = new Date(cursor);
        query = sql`
          SELECT 
            p.id,
            p.source,
            p.media_url,
            p.caption,
            p.taken_at,
            p.created_at,
            u.id as user_id,
            u.display_name,
            u.avatar_url,
            u.phone_hash
          FROM posts p
          JOIN users u ON p.user_id = u.id
          WHERE p.user_id = ANY(${networkUserIds})
            AND p.taken_at < ${cursorDate}
          ORDER BY p.taken_at DESC
          LIMIT ${limit}
        `;
      }
      
      const posts = await db.query(query);

      console.log(`📱 Found ${posts.length} posts for feed`);
      
      const items = posts.map(post => ({
        id: post.id,
        user: {
          id: post.user_id,
          display_name: post.display_name,
          avatar_url: post.avatar_url,
          phone_hash: post.phone_hash,
        },
        source: post.source,
        media_url: post.media_url,
        caption: post.caption,
        taken_at: post.taken_at,
        created_at: post.created_at,
      }));
      
      const nextCursor = items.length === limit 
        ? items[items.length - 1].taken_at 
        : null;
      
      return {
        items,
        next_cursor: nextCursor,
        network_size: networkUserIds.length,
      };
    } catch (error) {
      console.error('Feed error:', error);
      reply.code(500).send({
        error: 'server_error',
        message: 'Failed to fetch feed',
      });
    }
  });
}