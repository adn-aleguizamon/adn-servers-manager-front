'use client';

import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';

export function useSnapshotLogsRealtime(executionId: string) {
  const queryClient = useQueryClient();

  const handleNewLog = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.snapshotExecutions.detail(executionId),
    });
  }, [queryClient, executionId]);

  useEffect(() => {
    if (!executionId) {
      console.log('[Realtime] No execution ID, saltando suscripción a logs');
      return;
    }

    const schema = process.env.NEXT_PUBLIC_SUPABASE_SCHEMA || 'public';
    console.log(`[Realtime] Iniciando suscripción a logs para execution: ${executionId}`);
    console.log('[Realtime] Usando schema:', schema);

    const channel = supabase
      .channel(`snapshot-logs-${executionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema,
          table: 'snapshot_logs',
          filter: `execution_id=eq.${executionId}`,
        },
        handleNewLog,
      )
      .subscribe((status, err) => {
        console.log(`[Realtime] Estado de suscripción a logs (${executionId}):`, status);
        
        if (err) {
          console.error(`[Realtime] Error en suscripción a logs (${executionId}):`, err);
        }
        
        if (status === 'SUBSCRIBED') {
          console.log(`[Realtime] ✅ Conectado a logs de execution ${executionId}`);
        } else if (status === 'CHANNEL_ERROR') {
          console.error(`[Realtime] ❌ Error en el canal de logs para ${executionId}`);
        } else if (status === 'TIMED_OUT') {
          console.error(`[Realtime] ⏱️ Timeout en conexión a logs para ${executionId}`);
        } else if (status === 'CLOSED') {
          console.warn(`[Realtime] 🔌 Canal cerrado para logs de ${executionId}`);
        }
      });

    return () => {
      console.log(`[Realtime] Limpiando canal de logs para ${executionId}`);
      supabase.removeChannel(channel);
    };
  }, [executionId, handleNewLog]);
}
