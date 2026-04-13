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
      
      // Generar syncId en el cliente
      const clientSyncId = `sync_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
      
      // Abrir el modal con el syncId (esto conectará el SSE)
      setSyncId(clientSyncId);
      setIsSyncModalOpen(true);
      
      // Esperar un momento para que el SSE se conecte
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Iniciar la sincronización con el mismo syncId
      await syncDatabases(clientSyncId);
      
      toast.success('Sincronización iniciada');
    } catch (error) {
      setIsSyncModalOpen(false);
      setSyncId(null);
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
