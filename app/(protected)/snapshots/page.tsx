'use client';

import { useState } from 'react';
import { useNetcupAuth } from '@/hooks/use-netcup-auth';
import { NetcupConnectionStatus } from '@/components/snapshots/netcup-connection-status';
import { NetcupDeviceFlowDialog } from '@/components/snapshots/netcup-device-flow-dialog';

export default function SnapshotsPage() {
  const { data: authStatus, isLoading } = useNetcupAuth();
  const [showDeviceFlowDialog, setShowDeviceFlowDialog] = useState(false);

  const handleConnect = () => {
    setShowDeviceFlowDialog(true);
  };

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">Netcup Snapshots</h1>

      {!isLoading && !authStatus?.authenticated && (
        <NetcupConnectionStatus onConnect={handleConnect} />
      )}

      <p className="text-muted-foreground">Dashboard de snapshots - Placeholder</p>

      <NetcupDeviceFlowDialog 
        open={showDeviceFlowDialog} 
        onOpenChange={setShowDeviceFlowDialog} 
      />
    </div>
  );
}
