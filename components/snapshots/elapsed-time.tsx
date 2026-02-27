'use client';

import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock } from 'lucide-react';

interface ElapsedTimeProps {
  startedAt: string;
}

export function ElapsedTime({ startedAt }: ElapsedTimeProps) {
  const [elapsed, setElapsed] = useState('');

  useEffect(() => {
    const update = () => {
      setElapsed(
        formatDistanceToNow(new Date(startedAt), {
          locale: es,
          includeSeconds: true,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Clock className="h-3.5 w-3.5" />
      <span>Hace {elapsed}</span>
    </div>
  );
}
