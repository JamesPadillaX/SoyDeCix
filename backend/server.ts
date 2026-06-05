import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './routes/index.ts';
import { seedDatabase } from '../database/seeders/seed.ts';

async function bootstrap() {
  const app = express();
  app.set('trust proxy', 1); // Trust first proxy (Render, Vercel, etc.)
  const PORT = 3000;

  // 1. Database Seeder
  await seedDatabase();

  // 2. Security Middlewares
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }
  }));

  app.use(cors({
    origin: '*', // Allow all cross-references in the studio preview
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ limit: '15mb', extended: true }));

  // Global SQL/XSS Injection Prevention middleware (Strips < and >)
  const sanitizeValue = (val: any): any => {
    if (typeof val === 'string') {
      return val.replace(/[<>]/g, '');
    }
    if (Array.isArray(val)) {
      return val.map(sanitizeValue);
    }
    if (typeof val === 'object' && val !== null) {
      const sanitized: any = {};
      for (const key in val) {
        sanitized[key] = sanitizeValue(val[key]);
      }
      return sanitized;
    }
    return val;
  };

  app.use((req, res, next) => {
    if (req.body) req.body = sanitizeValue(req.body);
    if (req.query) req.query = sanitizeValue(req.query);
    if (req.params) req.params = sanitizeValue(req.params);
    next();
  });

  app.use(morgan('dev'));

  // 3. API Rate Limiting for security hardening
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === 'production' ? 200 : 10000, // Limit each IP to 10000 requests in development to prevent 429 blocks
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas peticiones. Por favor, reintente en unos minutos.' }
  });
  app.use('/api/', limiter);

  // 4. API Endpoints
  app.use('/api', apiRouter);

  // Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'online',
      platform: 'SoyDeCix',
      city: 'Chiclayo, PE',
      timestamp: new Date().toISOString()
    });
  });

  // 5. Asset Serving (Development vs. Production mode)
  if (process.env.NODE_ENV !== 'production') {
    if (process.env.SKIP_VITE === 'true') {
      console.log('⚡ Running in DEVELOPMENT mode (SKIP_VITE=true). Vite middleware is skipped.');
    } else {
      console.log('⚡ Running in DEVELOPMENT mode, mounting Vite middleware...');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    }
  } else {
    console.log('📦 Running in PRODUCTION mode, serving static files...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 SoyDeCix Application running at http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('💥 Failed to start SoyDeCix backend server:', err);
});
