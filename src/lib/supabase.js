import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ewiijiapgomkbrlbmaqy.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV3aWlqaWFwZ29ta2JybGJtYXF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1NTQwMDcsImV4cCI6MjA5NjEzMDAwN30.fco7T_QRgSWDi7Xk-0ML7QDF_DNvXiIccQJd2laSAeo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
