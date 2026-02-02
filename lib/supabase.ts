import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bhfmhulbuxuhutbdwdtg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJoZm1odWxidXh1aHV0YmR3ZHRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5Njc5NzAsImV4cCI6MjA4NTU0Mzk3MH0.d3XVsFwOK7UaVrlJ9b8yWL7j98qOs87HDbsvPFRBZEU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
