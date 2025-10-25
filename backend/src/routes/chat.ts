import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middlewares/authMiddleware.ts';
import { chatWithModelHistory } from '../services/aiService.ts';

export const router = Router();

router.post('/', /* requireAuth, */ async (req, res, next) => {
  try {
    // Validate prompt and optional message history
    const schema = z.object({
      prompt: z.string().min(1),
      messages: z.array(z.object({
        role: z.enum(['user', 'assistant', 'system']),
        content: z.string()
      })).optional()
    });
    const { prompt, messages } = schema.parse(req.body);

    // Call your Hugging Face model with history
    const text = await chatWithModelHistory(prompt, messages);
    res.json({ reply: text });

  } catch (e) {
    console.error(e);
    next(e);
  }
});

export default router;