'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Wifi, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

export function RealtimeIndicator() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const channel = supabase.channel('connection-status');

    channel.subscribe((status) => {
      setIsConnected(status === 'SUBSCRIBED');
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={isConnected ? 'default' : 'destructive'} className="gap-1 transition-all">
            {isConnected ? (
              <>
                <Wifi className="h-3 w-3" />
                <span className="hidden sm:inline">En vivo</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" />
                <span className="hidden sm:inline">Desconectado</span>
              </>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          {isConnected
            ? 'Conectado — Recibes actualizaciones en tiempo real'
            : 'Desconectado — Las actualizaciones pueden tardar'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
