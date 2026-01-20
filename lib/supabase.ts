
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabaseUrl = 'https://SUA_URL.supabase.co';
const supabaseKey = 'SUA_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface UserProfile {
  id: string;
  plan: 'free' | 'pro';
  credits: number;
  stories_today: number;
  last_reset: string;
}
