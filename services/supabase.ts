
import { createClient } from '@supabase/supabase-js';

// Em produção, essas variáveis devem estar no .env
// Para este ambiente de desenvolvimento, usamos fallback se não estiverem definidas
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://lugpcchjvrjbwacscfte.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1Z3BjY2hqdnJqYndhY3NjZnRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NDQ2MjcsImV4cCI6MjA4MjUyMDYyN30.H_5dXU7HAuv-8PKpYwC28TjWJh6cO72iyYRPI1Ds0qs";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
