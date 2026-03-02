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
    const channel = supabase
      .channel('snapshot-executions-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'snapshot_executions',
        },
        handleChange,
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.all });
          queryClient.invalidateQueries({ queryKey: queryKeys.snapshotExecutions.active });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [handleChange, queryClient]);
}
