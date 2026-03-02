/**
 * Cliente Supabase - SOLO PARA REALTIME
 * 
 * NO usar para:
 * - Queries directos a la BD (usar API backend)
 * - Autenticación (usar SSO de ADN)
 * - Storage (no aplica)
 * 
 * SÍ usar para:
 * - Suscribirse a cambios en snapshot_executions (tiempo real)
 * - Suscribirse a cambios en snapshot_logs (logs en vivo)
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (typeof window !== 'undefined') {
  console.log('[Supabase] Inicializando cliente Realtime');
  console.log('[Supabase] URL:', supabaseUrl);
  console.log('[Supabase] API Key presente:', !!supabaseAnonKey);
  console.log('[Supabase] API Key length:', supabaseAnonKey?.length || 0);
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  // No usar auth de Supabase
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
