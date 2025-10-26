import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';

export async function accountRoutes(server: FastifyInstance) {
  server.post('/privacy/hide-from-contacts', {
    preHandler: authenticate,
  }, async (request, reply) => {
    const { hidden } = request.body as { hidden: boolean };
    
    // TODO: Update privacy settings
    console.log('Update privacy:', hidden);
    
    return { hidden };
  });

  server.delete('/', {
    preHandler: authenticate,
  }, async (request, reply) => {
    // TODO: Delete user and all data
    console.log('Delete account');
    
    reply.code(204).send();
  });
}