'use client';

import { useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { useNetcupAuth } from '@/hooks/use-netcup-auth';
import { useSnapshotRealtime } from '@/hooks/use-snapshot-realtime';
import { NetcupConnectionStatus } from '@/components/snapshots/netcup-connection-status';
import { NetcupDeviceFlowDialog } from '@/components/snapshots/netcup-device-flow-dialog';
import { ActiveExecutionsSection } from '@/components/snapshots/active-executions-section';
import { ExecutionList } from '@/components/snapshots/execution-list';
import { ConfigList } from '@/components/snapshots/config-list';
import { ErrorBoundary } from '@/components/common/error-boundary';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ShieldAlert, Link as LinkIcon } from 'lucide-react';

export default function SnapshotsPage() {
  const { user, isLoading: authLoading, login } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  const { data: authStatus, isLoading: netcupLoading, error } = useNetcupAuth({
    enabled: !!user && isAdmin,
  });
  const [showDeviceFlowDialog, setShowDeviceFlowDialog] = useState(false);

  useSnapshotRealtime();

  const handleConnect = () => {
    setShowDeviceFlowDialog(true);
  };

  // Loading state
  if (authLoading || netcupLoading) {
    return (
      <div className="container mx-auto py-3">
        <h1 className="text-2xl font-bold mb-4">SM - Snapshots de Netcup</h1>
        <div className="animate-pulse">
          <div className="h-4 bg-muted rounded w-1/4 mb-4"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!user) {
    return (
      <div className="container mx-auto py-3">
        <h1 className="text-2xl font-bold mb-4">SM - Snapshots de Netcup</h1>
        <Alert>
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Acceso requerido</AlertTitle>
          <AlertDescription className="mt-2">
            <p>Debes iniciar sesión para acceder al sistema de snapshots.</p>
            <Button onClick={login} className="mt-3">
              Iniciar sesión
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Not admin - show access denied
  if (user.role !== 'admin' && user.role !== 'superadmin') {
    return (
      <div className="container mx-auto py-3">
        <h1 className="text-2xl font-bold mb-4">SM - Snapshots de Netcup</h1>
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Acceso denegado</AlertTitle>
          <AlertDescription className="mt-2">
            <p>Solo los usuarios con rol de administrador pueden acceder al sistema de snapshots automáticos.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Tu rol actual: <strong>{user.role}</strong>
            </p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Error loading Netcup status
  if (error) {
    return (
      <div className="container mx-auto py-3">
        <h1 className="text-2xl font-bold mb-4">SM - Snapshots de Netcup</h1>
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Error de conexión</AlertTitle>
          <AlertDescription className="mt-2">
            <p>No se pudo verificar el estado de conexión con Netcup.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Por favor, intenta recargar la página.
            </p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-3">
      <h1 className="text-2xl font-bold mb-4">SM - Snapshots de Netcup</h1>

      {!authStatus?.authenticated ? (
        <>
          <NetcupConnectionStatus onConnect={handleConnect} />
          <div className="mt-6">
            <EmptyState
              icon={<LinkIcon className="h-12 w-12" />}
              title="Netcup no está conectado"
              description="Conecta tu cuenta de Netcup para poder configurar snapshots automáticos."
              action={{
                label: 'Conectar con Netcup',
                onClick: handleConnect,
              }}
            />
          </div>
        </>
      ) : (
        <Tabs defaultValue="executions" className="space-y-4">
          <TabsList>
            <TabsTrigger value="executions">Ejecuciones</TabsTrigger>
            <TabsTrigger value="configurations">Configuraciones</TabsTrigger>
          </TabsList>
          <TabsContent value="executions" className="space-y-6">
            <ErrorBoundary>
              <ActiveExecutionsSection />
            </ErrorBoundary>
            <ErrorBoundary>
              <ExecutionList />
            </ErrorBoundary>
          </TabsContent>
          <TabsContent value="configurations">
            <ErrorBoundary>
              <ConfigList />
            </ErrorBoundary>
          </TabsContent>
        </Tabs>
      )}

      <NetcupDeviceFlowDialog
        open={showDeviceFlowDialog}
        onOpenChange={setShowDeviceFlowDialog}
      />
    </div>
  );
}
