'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { ContainersDataTable } from '@/components/containers/containers-data-table';
import { ScanContainersModal } from '@/components/containers/scan-containers-modal';
import { serversService, Server } from '@/services/servers.service';

export default function ContainersPage() {
  const [showScanModal, setShowScanModal] = useState(false);
  const [servers, setServers] = useState<Server[]>([]);
  const [existingContainers, setExistingContainers] = useState<string[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    loadServers();
  }, []);

  const loadServers = async () => {
    try {
      const data = await serversService.getAll();
      setServers(data);
    } catch (error) {
      console.error('Failed to load servers:', error);
    }
  };

  const handleScanSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Contenedores</h1>
          <p className="text-muted-foreground">Gestiona tus contenedores MariaDB</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowScanModal(true)}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Escanear Contenedores
          </Button>
        </div>
      </div>

      <ContainersDataTable key={refreshKey} />

      <ScanContainersModal
        open={showScanModal}
        onOpenChange={setShowScanModal}
        servers={servers}
        existingContainers={existingContainers}
        onSuccess={handleScanSuccess}
      />
    </div>
  );
}
