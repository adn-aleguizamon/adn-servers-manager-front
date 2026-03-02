'use client';

import { useSnapshotConfigs } from '@/hooks/use-snapshot-configs';
import { ConfigCard } from './config-card';
import { ConfigListSkeleton } from './config-list-skeleton';
import { ErrorMessage } from '@/components/common/error-message';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Plus, Camera } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function ConfigList() {
  const router = useRouter();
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
        <EmptyState
          icon={<Camera className="h-12 w-12" />}
          title="No hay servidores configurados"
          description="Agrega un servidor para comenzar a generar snapshots automáticos."
          action={{
            label: 'Agregar servidor',
            onClick: () => router.push('/snapshots/configs/new'),
          }}
        />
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
