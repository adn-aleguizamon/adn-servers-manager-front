'use client';

import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

type SnapshotExecution = {
  id: string;
  config_id: string;
  netcup_server_id: number;
  snapshot_name: string | null;
  status: string;
  progress: number;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
};

export function useSnapshotRealtime() {
  const queryClient = useQueryClient();

  const handleChange = useCallback(
    (payload: RealtimePostgresChangesPayload<SnapshotExecution>) => {
      const { eventType, new: newRecord } = payload;

      switch (eventType) {
        case 'INSERT':
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.all });
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.active });
          break;

        case 'UPDATE':
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.all });
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.active });

          if (newRecord?.id) {
            queryClient.invalidateQueries({
              queryKey: queryKeys.snapshotExecutions.detail(newRecord.id),
            });
          }
          break;
      }
    },
    [queryClient],
  );

  useEffect(() => {
    const schema = process.env.NEXT_PUBLIC_SUPABASE_SCHEMA || 'public';
    console.log('[Realtime] Iniciando suscripción a snapshot_executions...');
    console.log('[Realtime] Usando schema:', schema);
    
    const channel = supabase
      .channel('snapshot-executions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema,
          table: 'snapshot_executions',
        },
        handleChange,
      )
      .subscribe((status, err) => {
        console.log('[Realtime] Estado de suscripción:', status);
        
        if (err) {
          console.error('[Realtime] Error en suscripción:', err);
        }
        
        if (status === 'SUBSCRIBED') {
          console.log('[Realtime] ✅ Conectado a snapshot_executions');
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.all });
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.active });
        } else if (status === 'CHANNEL_ERROR') {
          console.error('[Realtime] ❌ Error en el canal de snapshot_executions');
        } else if (status === 'TIMED_OUT') {
          console.error('[Realtime] ⏱️ Timeout en conexión a snapshot_executions');
        } else if (status === 'CLOSED') {
          console.warn('[Realtime] 🔌 Canal cerrado para snapshot_executions');
        }
      });

    return () => {
      console.log('[Realtime] Limpiando canal de snapshot_executions');
      supabase.removeChannel(channel);
    };
  }, [handleChange, queryClient]);
}
