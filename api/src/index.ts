import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { config } from './config';
import { contactRoutes } from './routes/contacts';
import { instagramRoutes } from './routes/instagram';
import { feedRoutes } from './routes/feed';
import { accountRoutes } from './routes/account';
import { testConnection } from './db';
import { authRoutes } from './routes/auth';



const server = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
});

async function start() {

    try {
      // ... existing CORS setup

      // Test database connection
      await testConnection();

  
      // Register JWT
      await server.register(jwt, {
        secret: config.JWT_SECRET,
      });

      // Health checks
      server.get('/health', async () => {
        return { 
          status: 'ok', 
          timestamp: new Date().toISOString(),
          version: config.API_VERSION,
        };
      });
  
    // Register API routes
    await server.register(authRoutes, { prefix: `/${config.API_VERSION}/auth` });
    await server.register(contactRoutes, { prefix: `/${config.API_VERSION}/contacts` });
    await server.register(instagramRoutes, { prefix: `/${config.API_VERSION}/instagram` });
    await server.register(feedRoutes, { prefix: `/${config.API_VERSION}/feed` });
    await server.register(accountRoutes, { prefix: `/${config.API_VERSION}/account` });
  
  try {
    // Register CORS
    await server.register(cors, {
      origin: true,
    });

    // API version prefix
    server.get(`/${config.API_VERSION}/health`, async () => {
      return { 
        status: 'ok', 
        timestamp: new Date().toISOString(),
      };
    });

    // Start server
    await server.listen({ 
      port: config.PORT, 
      host: '0.0.0.0' 
    });
    
    console.log(`🚀 Orbit API running on http://localhost:${config.PORT}`);
    console.log(`📍 Health check: http://localhost:${config.PORT}/health`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }

} catch (err) {
  server.log.error(err);
  process.exit(1);
}

}

start();