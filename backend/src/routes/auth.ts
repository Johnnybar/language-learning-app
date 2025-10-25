import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseClient } from '../services/dbService.ts';

export const router = Router();

/**
 * These endpoints demonstrate server-side helpers around Supabase auth.
 * Most auth flows happen on the frontend; backend can verify or enrich.
 */

router.post('/register', async (req, res, next) => {
  try {
    const body = z.object({ email: z.string().email(), password: z.string().min(6) }).parse(req.body);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password
    });
    if (error) return res.status(400).json({ error: error.message });
    res.json({ user: data.user });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const body = z.object({ email: z.string().email(), password: z.string().min(6) }).parse(req.body);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: body.email,
      password: body.password
    });
    if (error) return res.status(400).json({ error: error.message });
    res.json({ session: data.session, user: data.user });
  } catch (e) {
    next(e);
  }
});
