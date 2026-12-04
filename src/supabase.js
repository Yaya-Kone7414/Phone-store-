import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bkyvpqggjlzijsgidazt.supabase.co';

const supabaseKey = 'sb_publishable_i_PmOCvGLU9LRskbDenh8A_rlRMG9L3';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);