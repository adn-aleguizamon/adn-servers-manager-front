'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { SyncModal } from '@/components/backup-manager/sync-modal';

export function QuickActions() {
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  const handleOpenSyncModal = () => {
    setIsSyncModalOpen(true);
  };

  return (
    <>
      <div className="flex gap-2">
        <Button onClick={handleOpenSyncModal}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Sincronizar Bases de Datos
        </Button>
      </div>

      <SyncModal
        open={isSyncModalOpen}
        onOpenChange={setIsSyncModalOpen}
      />
    </>
  );
}
