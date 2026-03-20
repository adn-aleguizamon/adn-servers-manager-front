'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { serversService, Server, CreateServerDto } from '@/services/servers.service';
import { useToast } from '@/hooks/use-toast';

interface ServerFormDialogProps {
  open: boolean;
  server?: Server | null;
  onClose: (refresh?: boolean) => void;
}

export function ServerFormDialog({ open, server, onClose }: ServerFormDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateServerDto>>({
    name: '',
    description: '',
    type: 'docker',
    ipAddress: '',
    agentPort: 3100,
    agentApiKey: '',
    dockerDataPath: '/var/docker-data/mariadb',
    templatePath: '/home/adn/mariadb-client',
    enabled: true,
    createdBy: 'user',
  });

  useEffect(() => {
    if (server) {
      setFormData({
        name: server.name,
        description: server.description || '',
        type: server.type,
        ipAddress: server.ipAddress,
        agentPort: server.agentPort,
        agentApiKey: server.agentApiKey,
        dockerDataPath: server.dockerDataPath,
        templatePath: server.templatePath,
        enabled: server.enabled,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        type: 'docker',
        ipAddress: '',
        agentPort: 3100,
        agentApiKey: '',
        dockerDataPath: '/var/docker-data/mariadb',
        templatePath: '/home/adn/mariadb-client',
        enabled: true,
        createdBy: 'user',
      });
    }
  }, [server, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      if (server) {
        await serversService.update(server.id, formData);
        toast({
          title: 'Success',
          description: 'Server updated successfully',
        });
      } else {
        await serversService.create(formData as CreateServerDto);
        toast({
          title: 'Success',
          description: 'Server created successfully',
        });
      }
      
      onClose(true);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save server',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{server ? 'Edit Server' : 'Add Server'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="docker">Docker</SelectItem>
                  <SelectItem value="linux">Linux</SelectItem>
                  <SelectItem value="windows">Windows</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ipAddress">IP Address *</Label>
              <Input
                id="ipAddress"
                value={formData.ipAddress}
                onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                placeholder="192.168.1.100"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="agentPort">Agent Port</Label>
              <Input
                id="agentPort"
                type="number"
                value={formData.agentPort}
                onChange={(e) => setFormData({ ...formData, agentPort: parseInt(e.target.value) })}
                placeholder="3100"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="agentApiKey">Agent API Key</Label>
            <Input
              id="agentApiKey"
              type="password"
              value={formData.agentApiKey}
              onChange={(e) => setFormData({ ...formData, agentApiKey: e.target.value })}
              placeholder="Enter secure API key"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dockerDataPath">Docker Data Path</Label>
              <Input
                id="dockerDataPath"
                value={formData.dockerDataPath}
                onChange={(e) => setFormData({ ...formData, dockerDataPath: e.target.value })}
                placeholder="/var/docker-data/mariadb"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="templatePath">Template Path</Label>
              <Input
                id="templatePath"
                value={formData.templatePath}
                onChange={(e) => setFormData({ ...formData, templatePath: e.target.value })}
                placeholder="/home/adn/mariadb-client"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="enabled"
              checked={formData.enabled}
              onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
            />
            <Label htmlFor="enabled">Enabled</Label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onClose()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : server ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
