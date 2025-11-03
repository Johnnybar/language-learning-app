import axios from 'axios';
import { supabase } from './supabase';

const isProd = import.meta.env.PROD;
const prodBase = typeof window !== 'undefined' ? window.location.origin : '';

const baseURL = isProd
  ? prodBase // always same origin in production
  : import.meta.env?.VITE_API_BASE || 'http://localhost:3000';

export const api = axios.create({ baseURL });

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});
