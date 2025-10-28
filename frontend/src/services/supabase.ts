import { createClient } from '@supabase/supabase-js';

const url = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;
const mockFlag = (import.meta as any).env?.VITE_MOCK_SUPABASE === 'true';

const isPlaceholder = (v?: string) =>
  !v || v === 'your_supabase_url' || v === 'your_supabase_anon_key' || v === 'dummy' || v === 'dummy_key' || v === 'dummy_key_for_development';

const shouldUseMock = mockFlag || isPlaceholder(url) || isPlaceholder(key);

/**
 * Creates a minimal in-memory mock of Supabase's auth interface used by the app.
 *
 * Inputs: none
 * Outputs: object with `auth` API subset: getSession, onAuthStateChange, signUp, signInWithPassword, signOut
 * Side effects: stores session in module state and notifies listeners on changes
 */
const createMockSupabase = () => {
  let session: any = null;
  const listeners = new Set<(event: string, s: any) => void>();

  /**
   * Notifies all onAuthStateChange listeners.
   * Inputs: event string and session value
   * Outputs: void
   * Side effects: invokes registered callbacks synchronously
   */
  const notify = (event: string, s: any) => {
    for (const l of Array.from(listeners)) l(event, s);
  };

  const auth = {
    /**
     * Returns the current mock session.
     * Inputs: none
     * Outputs: { data: { session }, error: null }
     * Side effects: none
     */
    getSession: async () => ({ data: { session }, error: null }),

    /**
     * Subscribes to auth state changes.
     * Inputs: callback invoked with (event, session)
     * Outputs: { data: { subscription: { unsubscribe() } } }
     * Side effects: registers callback until unsubscribed
     */
    onAuthStateChange: (cb: (event: string, s: any) => void) => {
      listeners.add(cb);
      return {
        data: {
          subscription: {
            unsubscribe: () => listeners.delete(cb)
          }
        }
      } as any;
    },

    /**
     * Mocks sign up: creates a user and sets no active session.
     * Inputs: { email, password }
     * Outputs: { data: { user }, error: null }
     * Side effects: none
     */
    signUp: async ({ email }: { email: string; password: string }) => ({
      data: { user: { id: 'mock-user', email } },
      error: null
    }),

    /**
     * Mocks password sign-in: sets a session and notifies listeners.
     * Inputs: { email, password }
     * Outputs: { data: { user, session }, error: null }
     * Side effects: updates in-memory session and notifies listeners
     */
    signInWithPassword: async ({ email }: { email: string; password: string }) => {
      session = { access_token: 'mock-token', user: { id: 'mock-user', email } };
      notify('SIGNED_IN', session);
      return { data: { user: { id: 'mock-user', email }, session }, error: null } as any;
    },

    /**
     * Mocks sign out: clears session and notifies listeners.
     * Inputs: none
     * Outputs: { error: null }
     * Side effects: clears in-memory session
     */
    signOut: async () => {
      session = null;
      notify('SIGNED_OUT', session);
      return { error: null } as any;
    }
  };

  return { auth } as any;
};

export const supabase = shouldUseMock ? createMockSupabase() : createClient(url as string, key as string);
