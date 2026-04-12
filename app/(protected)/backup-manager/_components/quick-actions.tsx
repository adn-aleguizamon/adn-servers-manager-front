'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Database } from 'lucide-react';
import { SyncModal } from '@/components/backup-manager/sync-modal';
import { syncDatabases } from '@/lib/api/backup-manager';
import { toast } from 'sonner';

export function QuickActions() {
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncId, setSyncId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      const response = await syncDatabases();
      setSyncId(response.syncId);
      setIsSyncModalOpen(true);
      toast.success('Sincronización iniciada');
    } catch (error) {
      toast.error('Error al iniciar la sincronización');
      console.error('Sync error:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Button onClick={handleSync} disabled={isSyncing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
          Sincronizar Bases de Datos
        </Button>
      </div>

      <SyncModal
        open={isSyncModalOpen}
        onOpenChange={setIsSyncModalOpen}
        syncId={syncId}
      />
    </>
  );
}
