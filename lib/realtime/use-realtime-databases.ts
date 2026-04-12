import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase-client';

export function useRealtimeDatabases() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('databases-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'databases',
        },
        (payload) => {
          console.log('Database change:', payload);
          
          queryClient.invalidateQueries({ queryKey: ['databases'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
