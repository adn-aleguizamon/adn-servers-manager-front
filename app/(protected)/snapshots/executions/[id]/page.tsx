'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExecutionDetailSkeleton } from '@/components/snapshots/execution-detail-skeleton';
import { ErrorMessage } from '@/components/common/error-message';
import { ExecutionInfoCard } from '@/components/snapshots/execution-info-card';
import { LogViewer } from '@/components/snapshots/log-viewer';
import { useExecutionDetail } from '@/hooks/use-execution-detail';
import { useSnapshotLogsRealtime } from '@/hooks/use-snapshot-logs-realtime';

const ACTIVE_STATUSES = [
  'PENDING',
  'VALIDATING',
  'SHUTTING_DOWN',
  'CREATING_SNAPSHOT',
  'WAITING_TASK',
  'STARTING_UP',
  'CLEANING_UP',
];

export default function ExecutionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: execution, isLoading, error, refetch } = useExecutionDetail(id);

  useSnapshotLogsRealtime(id);

  const handleBack = () => {
    router.push('/snapshots');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Button>
        </div>
        <ExecutionDetailSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={handleBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <ErrorMessage error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={handleBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <ErrorMessage 
          error={new Error('Ejecución no encontrada. La ejecución que buscas no existe o no tienes permisos para verla.')} 
        />
      </div>
    );
  }

  const isActive = ACTIVE_STATUSES.includes(execution.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold">SM - Detalle de Ejecución</h1>
          <p className="text-muted-foreground">
            {execution.config?.netcupServerName || `Server ${execution.netcupServerId}`}
          </p>
        </div>
      </div>

      <ExecutionInfoCard execution={execution} />

      <LogViewer logs={execution.logs} isLive={isActive} />
    </div>
  );
}
