import { createClient, SupabaseClient } from '@supabase/supabase-js';

// In-memory store used by the mock client during development without Supabase.
const mockStore = {
  vocab: [] as Array<{
    id: string;
    user_id: string;
    term: string;
    translation: string;
    notes: string | null;
    created_at: string;
  }>
};

let client: SupabaseClient | any | null = null;

/**
 * Determines whether the app should use a mock Supabase client instead of a real one.
 *
 * Inputs: none (reads process.env)
 * Outputs: boolean indicating mock mode
 * Side effects: none
 */
export const isMockSupabaseEnabled = (): boolean => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY, MOCK_SUPABASE } = process.env;
  const isPlaceholder = (v?: string) =>
    !v || v === 'your_supabase_url' || v === 'your_supabase_anon_key' || v === 'dummy' || v === 'dummy_key' || v === 'dummy_key_for_development';
  return MOCK_SUPABASE === 'true' || isPlaceholder(SUPABASE_URL) || isPlaceholder(SUPABASE_ANON_KEY);
};

/**
 * Returns a Supabase client. Falls back to a mock client if env vars are missing or placeholders.
 *
 * Inputs: none (reads process.env)
 * Outputs: Supabase-like client (real or mock)
 * Side effects: creates a singleton client instance
 */
export const getSupabaseClient = () => {
  if (client) return client;

  if (isMockSupabaseEnabled()) {
    // Minimal mock covering used surface area in this app.
    const mockAuth = {
      /**
       * Mocks retrieving a user from a token.
       * Inputs: token string
       * Outputs: { data: { user }, error }
       * Side effects: none
       */
      getUser: async (_token: string) => ({
        data: { user: { id: 'mock-user', email: 'mock@example.com' } },
        error: null
      }),
      /**
       * Mocks sign up flow.
       * Inputs: credentials with email/password
       * Outputs: { data: { user }, error }
       * Side effects: none
       */
      signUp: async ({ email }: { email: string; password: string }) => ({
        data: { user: { id: 'mock-user', email } },
        error: null
      }),
      /**
       * Mocks sign in with password.
       * Inputs: credentials with email/password
       * Outputs: { data: { user, session }, error }
       * Side effects: none
       */
      signInWithPassword: async ({ email }: { email: string; password: string }) => ({
        data: { user: { id: 'mock-user', email }, session: { access_token: 'mock-token' } },
        error: null
      })
    };

    /**
     * Mocks query builder for a table.
     * Supports: insert(...).select().single(), select('*').eq(...).order(...)
     */
    const from = (table: string) => {
      if (table !== 'vocab') {
        // Return minimal pass-through for unknown tables
        return {
          insert: () => ({ select: () => ({ single: async () => ({ data: null, error: null }) }) }),
          select: () => ({ eq: () => ({ order: async () => ({ data: [], error: null }) }) })
        } as any;
      }

      return {
        insert: (row: any) => ({
          select: () => ({
            single: async () => {
              const now = new Date().toISOString();
              const saved = {
                id: `${Date.now()}`,
                created_at: now,
                notes: row.notes ?? null,
                ...row
              };
              mockStore.vocab.push(saved);
              return { data: saved, error: null };
            }
          })
        }),
        select: (_columns: string) => ({
          eq: (column: string, value: any) => ({
            order: async (_by: string, options?: { ascending?: boolean }) => {
              const filtered = mockStore.vocab.filter((v) => (v as any)[column] === value);
              const sorted = filtered.sort((a, b) =>
                options?.ascending ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)
              );
              return { data: sorted, error: null };
            }
          })
        })
      } as any;
    };

    client = { auth: mockAuth, from } as any;
    return client;
  }

  const url = process.env.SUPABASE_URL as string;
  const key = process.env.SUPABASE_ANON_KEY as string;
  client = createClient(url, key);
  return client;
};
