'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle, XCircle, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import { containerCreationService, ContainerCreationJob } from '@/services/container-creation.service';
import { useToast } from '@/hooks/use-toast';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [job, setJob] = useState<ContainerCreationJob | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadJobDetails();
      const interval = setInterval(loadJobDetails, 5000);
      return () => clearInterval(interval);
    }
  }, [params.id]);

  const loadJobDetails = async () => {
    try {
      const [jobData, logsData] = await Promise.all([
        containerCreationService.getJob(params.id as string),
        containerCreationService.getJobLogs(params.id as string),
      ]);
      setJob(jobData);
      setLogs(logsData);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al cargar los detalles del trabajo',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'completed_with_errors':
        return <AlertCircle className="h-6 w-6 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-6 w-6 text-red-500" />;
      case 'processing':
        return <RefreshCw className="h-6 w-6 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-6 w-6 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      completed: 'default',
      completed_with_errors: 'secondary',
      failed: 'destructive',
      processing: 'default',
      pending: 'outline',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-600';
      case 'warn':
        return 'text-yellow-600';
      case 'info':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex justify-center items-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Trabajo no encontrado</p>
            <Button className="mt-4" onClick={() => router.push('/container-creation')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Trabajos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      {/* Header mejorado con título, subtítulo y botón volver */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/container-creation')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              {getStatusIcon(job.status)}
              <div>
                <h1 className="text-3xl font-bold">
                  Trabajo de Creación de Contenedores
                </h1>
                <p className="text-muted-foreground mt-1">
                  Servidor: {job.server?.name || 'Desconocido'} • ID: {job.id.substring(0, 8)}
                </p>
              </div>
            </div>
          </div>
          <div>
            {getStatusBadge(job.status)}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <CardTitle className="text-xl">
                    Detalles del Trabajo
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Creado: {new Date(job.createdAt).toLocaleString('es-ES')}
                  </p>
                </div>
              </div>
              {getStatusBadge(job.status)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Total Contenedores</p>
                <p className="text-2xl font-bold">{job.totalContainers}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Creados</p>
                <p className="text-2xl font-bold text-green-600">{job.createdCount}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fallidos</p>
                <p className="text-2xl font-bold text-red-600">{job.failedCount}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Omitidos</p>
                <p className="text-2xl font-bold text-yellow-600">{job.skippedCount}</p>
              </div>
            </div>

            <div className="mt-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Creado:</span>
                <span>{new Date(job.createdAt).toLocaleString()}</span>
              </div>
              {job.startedAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Iniciado:</span>
                  <span>{new Date(job.startedAt).toLocaleString()}</span>
                </div>
              )}
              {job.completedAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Completado:</span>
                  <span>{new Date(job.completedAt).toLocaleString()}</span>
                </div>
              )}
              {job.notifyEmail && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email de Notificación:</span>
                  <span className="flex items-center gap-2">
                    {job.notifyEmail}
                    {job.emailSent && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Registros de Ejecución</CardTitle>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No hay registros disponibles</p>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {logs.map((log, index) => (
                  <div
                    key={index}
                    className="border-l-2 pl-4 py-2 text-sm font-mono"
                    style={{
                      borderLeftColor:
                        log.level === 'error'
                          ? '#ef4444'
                          : log.level === 'warn'
                          ? '#f59e0b'
                          : '#3b82f6',
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                      <span className={`font-semibold ${getLogLevelColor(log.level)}`}>
                        [{log.level.toUpperCase()}]
                      </span>
                      <span className="flex-1">{log.message}</span>
                    </div>
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <pre className="mt-1 text-xs text-muted-foreground overflow-x-auto">
                        {JSON.stringify(log.metadata, null, 2)}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
