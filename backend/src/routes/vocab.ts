import { Router } from 'express';
import { z } from 'zod';
// import { router as authRouter } from '../middlewares/authMiddleware';
import { getSupabaseClient } from '../services/dbService';

export const router = Router();

// Create or upsert a vocab item
router.post('/',/*requireAuth*/ async (req, res, next) => {
  try {
    const schema = z.object({
      term: z.string(),
      translation: z.string(),
      notes: z.string().optional()
    });
    const body = schema.parse(req.body);

    const supabase = getSupabaseClient();
    const user = (req as any).user;
    const { data, error } = await supabase.from('vocab').insert({
      user_id: user.id,
      term: body.term,
      translation: body.translation,
      notes: body.notes ?? null
    }).select().single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ item: data });
  } catch (e) {
    next(e);
  }
});

// List user vocab
router.get('/',/*requireAuth*/ async (req, res, next) => {
  try {
    const supabase = getSupabaseClient();
    const user = (req as any).user;
    const { data, error } = await supabase.from('vocab').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (error) return res.status(400).json({ error: error.message });
    res.json({ items: data });
  } catch (e) {
    next(e);
  }
});
