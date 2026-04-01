'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Server, Database } from 'lucide-react';
import { serversService, Server as ServerType } from '@/services/servers.service';
import { mariadbTemplatesService, MariaDBTemplate } from '@/services/mariadb-templates.service';
import { ContainerCreationForm } from '@/components/container-creation/container-creation-form';
import { JobsDataTable } from '@/components/container-creation/jobs-data-table';
import { useToast } from '@/hooks/use-toast';

export default function ContainerCreationPage() {
  const router = useRouter();
  const [servers, setServers] = useState<ServerType[]>([]);
  const [templates, setTemplates] = useState<MariaDBTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [serversData, templatesData] = await Promise.all([
        serversService.getAll('docker'),
        mariadbTemplatesService.getAll(),
      ]);
      setServers(serversData);
      setTemplates(templatesData);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al cargar los datos',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (servers.length === 0 || templates.length === 0) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            {servers.length === 0 ? (
              <>
                <Server className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No se encontraron servidores Docker</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Por favor, agregue un servidor Docker primero
                </p>
                <Button onClick={() => window.location.href = '/servers'}>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Servidor
                </Button>
              </>
            ) : (
              <>
                <Database className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No se encontraron plantillas</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Por favor, agregue una plantilla MariaDB primero
                </p>
                <Button onClick={() => window.location.href = '/mariadb-templates'}>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Plantilla
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Desplegar en Lote</h1>
          <p className="text-muted-foreground">Crear contenedores MariaDB en lote</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Lote
          </Button>
        )}
      </div>

      {showForm ? (
        <ContainerCreationForm
          servers={servers}
          templates={templates}
          onCancel={() => setShowForm(false)}
          onSuccess={(jobId: string) => {
            toast({
              title: 'Lote Creado',
              description: 'Redirigiendo a la página de progreso...',
            });
            router.push(`/container-creation/jobs/${jobId}`);
          }}
        />
      ) : (
        <JobsDataTable />
      )}
    </div>
  );
}
