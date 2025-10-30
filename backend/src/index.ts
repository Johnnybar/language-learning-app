import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { router as authRouter } from './routes/auth';
import { router as chatRouter } from './routes/chat';
import { router as vocabRouter } from './routes/vocab';
import ttsRouter from './routes/tts';
import { errorHandler } from './middlewares/errorHandler';
import path from 'path';

dotenv.config();

const app = express();

// ✅ Configure CORS once, before routes
app.use(cors({
  origin: 'http://localhost:5173', // your frontend
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ✅ Handle preflight requests explicitly (important for OPTIONS)
app.options('*', cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json());

// ✅ Health check route
app.get('/health', (_req, res) => res.json({ ok: true }));

// ✅ Routers
app.use('/auth', authRouter);
app.use('/chat', chatRouter);
app.use('/vocab', vocabRouter);
app.use('/tts', ttsRouter);
// -----------------------------------------------------------------------------
// 🧱 5. Serve frontend build in production
// -----------------------------------------------------------------------------
// This assumes your Vite build output lives in "../frontend/dist" relative to backend/


  if (process.env.NODE_ENV === 'production') {
    const frontendDistPath = path.join(process.cwd(), '../frontend/dist');
    app.use(express.static(frontendDistPath));

    // Fallback route so client-side routing works (e.g., React Router)
    app.get('*', (_req, res) => {
      res.sendFile(path.join(frontendDistPath, 'index.html'));
    });
  }

// -----------------------------------------------------------------------------
// ⚠️ 6. Global error handler
// -----------------------------------------------------------------------------


// ✅ Global error handler (should come last)
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`[backend] listening on 0.0.0.0:${port}`);
});