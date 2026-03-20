'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Server as ServerIcon, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { serversService, Server } from '@/services/servers.service';
import { ServerFormDialog } from '@/components/servers/server-form-dialog';
import { useToast } from '@/hooks/use-toast';

export default function ServersPage() {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedServer, setSelectedServer] = useState<Server | null>(null);
  const [pingingServer, setPingingServer] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadServers();
  }, []);

  const loadServers = async () => {
    try {
      setLoading(true);
      const data = await serversService.getAll();
      setServers(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load servers',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePing = async (server: Server) => {
    try {
      setPingingServer(server.id);
      const result = await serversService.ping(server.id);
      
      if (result.success) {
        toast({
          title: 'Ping successful',
          description: `Latency: ${result.latency}ms`,
        });
      } else {
        toast({
          title: 'Ping failed',
          description: result.error,
          variant: 'destructive',
        });
      }
      
      await loadServers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to ping server',
        variant: 'destructive',
      });
    } finally {
      setPingingServer(null);
    }
  };

  const handleEdit = (server: Server) => {
    setSelectedServer(server);
    setDialogOpen(true);
  };

  const handleDelete = async (server: Server) => {
    if (!confirm(`Are you sure you want to delete ${server.name}?`)) return;

    try {
      await serversService.delete(server.id);
      toast({
        title: 'Success',
        description: 'Server deleted successfully',
      });
      await loadServers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete server',
        variant: 'destructive',
      });
    }
  };

  const handleDialogClose = (refresh?: boolean) => {
    setDialogOpen(false);
    setSelectedServer(null);
    if (refresh) {
      loadServers();
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Docker Servers</h1>
          <p className="text-muted-foreground">Manage your Docker servers</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Server
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {servers.map((server) => (
            <Card key={server.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <ServerIcon className="h-5 w-5" />
                    <CardTitle>{server.name}</CardTitle>
                  </div>
                  <Badge variant={server.enabled ? 'default' : 'secondary'}>
                    {server.status}
                  </Badge>
                </div>
                <CardDescription>{server.description || 'No description'}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium">{server.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IP:</span>
                    <span className="font-medium">{server.ipAddress}</span>
                  </div>
                  {server.agentPort && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Agent Port:</span>
                      <span className="font-medium">{server.agentPort}</span>
                    </div>
                  )}
                  {server.lastPingAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Ping:</span>
                      <span className="font-medium">
                        {new Date(server.lastPingAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePing(server)}
                    disabled={pingingServer === server.id}
                  >
                    {pingingServer === server.id ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : server.lastPingAt ? (
                      <Wifi className="h-4 w-4" />
                    ) : (
                      <WifiOff className="h-4 w-4" />
                    )}
                    <span className="ml-2">Ping</span>
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleEdit(server)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(server)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && servers.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64">
            <ServerIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No servers found</p>
            <p className="text-sm text-muted-foreground mb-4">
              Get started by adding your first Docker server
            </p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Server
            </Button>
          </CardContent>
        </Card>
      )}

      <ServerFormDialog
        open={dialogOpen}
        server={selectedServer}
        onClose={handleDialogClose}
      />
    </div>
  );
}
