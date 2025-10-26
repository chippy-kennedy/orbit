import { FastifyInstance } from 'fastify';
import { config, z } from 'zod';
import { sendOTP, verifyOTP, getStoredOTP } from '../services/phoneService';
import { findOrCreateUser } from '../services/userService';

const startPhoneSchema = z.object({
  phone_number: z.string().regex(/^\+[1-9]\d{1,14}$/),
});

const verifyPhoneSchema = z.object({
  phone_number: z.string(),
  code: z.string(),
});

export async function authRoutes(server: FastifyInstance) {
  // Start phone verification
  server.post('/phone/start', async (request, reply) => {
    try {
      const body = startPhoneSchema.parse(request.body);
      
      await sendOTP(body.phone_number);
      
      return { success: true };
    } catch (error) {
      reply.code(400).send({
        error: 'validation_error',
        message: 'Invalid phone number format',
      });
    }
  });

  // Verify OTP
  server.post('/phone/verify', async (request, reply) => {
    try {
      const body = verifyPhoneSchema.parse(request.body);
      
      const isValid = await verifyOTP(body.phone_number, body.code);
      
      if (!isValid) {
        return reply.code(401).send({
          error: 'verification_failed',
          message: 'Invalid or expired code',
        });
      }
      
      // Create or find user
      const user = await findOrCreateUser(body.phone_number);
      
      // Generate JWT
      const token = server.jwt.sign({
        userId: user.id,
        phoneHash: user.phone_hash,
      });
      
      return {
        token,
        user: {
          id: user.id,
          display_name: user.display_name,
          avatar_url: user.avatar_url,
          phone_hash: user.phone_hash,
          insta_connected: user.insta_connected,
        },
      };
    } catch (error) {
      console.error('Verification error:', error);
      reply.code(500).send({
        error: 'server_error',
        message: 'Verification failed',
      });
    }
  });
}