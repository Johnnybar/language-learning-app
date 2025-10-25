import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { router as authRouter } from './routes/auth.ts';
import { router as chatRouter } from './routes/chat.ts';
import { router as vocabRouter } from './routes/vocab.ts';
import ttsRouter from './routes/tts.ts';
import { errorHandler } from './middlewares/errorHandler.ts';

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

// ✅ Global error handler (should come last)
app.use(errorHandler);

// ✅ Listen only once, on one port
const port = 3001;
console.log(`[backend] listening on http://localhost:${port}`);

app.listen(port);
