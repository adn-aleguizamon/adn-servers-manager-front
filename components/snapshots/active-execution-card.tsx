'use client';

import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/common/status-badge';
import { ElapsedTime } from './elapsed-time';
import type { SnapshotExecution } from '@/types/snapshot-execution';
import { Server } from 'lucide-react';

interface ActiveExecutionCardProps {
  execution: SnapshotExecution;
}

export function ActiveExecutionCard({ execution }: ActiveExecutionCardProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/snapshots/executions/${execution.id}`);
  };

  const serverName = execution.config?.netcupServerName || `Server ${execution.netcupServerId}`;

  return (
    <Card
      className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={handleClick}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Server className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="min-w-0">
              <h3 className="font-semibold truncate">
                {serverName}
              </h3>
              <p className="text-sm text-muted-foreground">
                ({execution.netcupServerId})
              </p>
            </div>
          </div>
          <StatusBadge status={execution.status} size="sm" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progreso</span>
            <span className="font-medium">{execution.progress}%</span>
          </div>
          <Progress value={execution.progress} className="h-2" />
        </div>

        <ElapsedTime startedAt={execution.startedAt} />
      </div>
    </Card>
  );
}
