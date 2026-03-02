'use client';

import { useSnapshotConfigs } from '@/hooks/use-snapshot-configs';
import { ConfigCard } from './config-card';
import { ConfigListSkeleton } from './config-list-skeleton';
import { ErrorMessage } from '@/components/common/error-message';
import { Button } from '@/components/ui/button';
import { Plus, Server } from 'lucide-react';
import Link from 'next/link';

export function ConfigList() {
  const { data, isLoading, error, refetch } = useSnapshotConfigs();

  if (isLoading) {
    return <ConfigListSkeleton />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={() => refetch()} />;
  }

  const configs = data?.data || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Servidores configurados ({configs.length})
        </h2>
        <Link href="/snapshots/configs/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Agregar servidor
          </Button>
        </Link>
      </div>

      {configs.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <Server className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">
            No hay servidores configurados. Agrega uno para comenzar.
          </p>
          <Link href="/snapshots/configs/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Agregar servidor
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {configs.map((config) => (
            <ConfigCard key={config.id} config={config} />
          ))}
        </div>
      )}
    </div>
  );
}
