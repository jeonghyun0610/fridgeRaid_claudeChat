import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const IS_SUPABASE_MOCK =
  !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY;

let _supabase: SupabaseClient | null = null;

if (IS_SUPABASE_MOCK) {
  console.log('[Supabase] No credentials — using in-memory mock DB');
} else {
  _supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

export const supabase = _supabase;

export type Database = {
  public: {
    Tables: {
      pantry_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          quantity: string | null;
          expiry_date: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['pantry_items']['Row'], 'id' | 'created_at'>;
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          recipe_id: string;
          recipe_data: Record<string, unknown>;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookmarks']['Row'], 'id' | 'created_at'>;
      };
      recipe_cache: {
        Row: {
          cache_key: string;
          recipe_data: Record<string, unknown>;
          created_at: string;
        };
        Insert: Database['public']['Tables']['recipe_cache']['Row'];
      };
    };
  };
};
