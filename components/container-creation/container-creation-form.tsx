'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Plus, Eye, EyeOff } from 'lucide-react';
import { Server } from '@/services/servers.service';
import { MariaDBTemplate } from '@/services/mariadb-templates.service';
import { containerCreationService, ContainerItem } from '@/services/container-creation.service';
import { useToast } from '@/hooks/use-toast';

interface ContainerCreationFormProps {
  servers: Server[];
  templates: MariaDBTemplate[];
  onCancel: () => void;
  onSuccess: () => void;
}

interface ContainerRow extends ContainerItem {
  id: string;
}

export function ContainerCreationForm({ servers, templates, onCancel, onSuccess }: ContainerCreationFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [serverId, setServerId] = useState(servers[0]?.id || '');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [containers, setContainers] = useState<ContainerRow[]>([
    {
      id: crypto.randomUUID(),
      clientName: '',
      slug: '',
      port: 3306,
      templateId: templates.find(t => t.isDefault)?.id || templates[0]?.id || '',
      innodbBufferPoolSize: '2G',
      memoryLimit: '2.6g',
      mysqlRootPassword: '',
    },
  ]);

  const addRow = () => {
    setContainers([
      ...containers,
      {
        id: crypto.randomUUID(),
        clientName: '',
        slug: '',
        port: 3306,
        templateId: templates.find(t => t.isDefault)?.id || templates[0]?.id || '',
        innodbBufferPoolSize: '2G',
        memoryLimit: '2.6g',
        mysqlRootPassword: '',
      },
    ]);
  };

  const removeRow = (id: string) => {
    if (containers.length === 1) return;
    setContainers(containers.filter(c => c.id !== id));
  };

  const updateRow = (id: string, field: keyof ContainerItem, value: any) => {
    setContainers(containers.map(c => {
      if (c.id === id) {
        const updated = { ...c, [field]: value };
        
        // Auto-calculate memory limit when innodb changes
        if (field === 'innodbBufferPoolSize') {
          updated.memoryLimit = containerCreationService.calculateContainerMemory(value);
        }
        
        // Auto-generate slug from client name and port
        if (field === 'clientName' || field === 'port') {
          const name = field === 'clientName' ? value : c.clientName;
          const port = field === 'port' ? value : c.port;
          if (name && port) {
            updated.slug = `${port}-${name.toLowerCase().replace(/\s+/g, '-')}`;
          }
        }
        
        return updated;
      }
      return c;
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    for (const container of containers) {
      if (!container.clientName || !container.slug || !container.port || !container.mysqlRootPassword) {
        toast({
          title: 'Validation Error',
          description: 'Please fill all required fields',
          variant: 'destructive',
        });
        return;
      }
    }

    try {
      setLoading(true);
      
      await containerCreationService.createBatch({
        serverId,
        containers: containers.map(({ id, ...rest }) => rest),
        notifyEmail: notifyEmail || undefined,
        createdBy: 'user',
      });
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create batch',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Batch Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="server">Target Server *</Label>
              <Select value={serverId} onValueChange={setServerId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {servers.map(server => (
                    <SelectItem key={server.id} value={server.id}>
                      {server.name} ({server.ipAddress})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notifyEmail">Notification Email (optional)</Label>
              <Input
                id="notifyEmail"
                type="email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="email@example.com"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Containers ({containers.length})</CardTitle>
            <Button type="button" size="sm" onClick={addRow}>
              <Plus className="mr-2 h-4 w-4" />
              Add Row
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 text-sm font-medium">Client Name *</th>
                  <th className="text-left p-2 text-sm font-medium">Slug *</th>
                  <th className="text-left p-2 text-sm font-medium">Port *</th>
                  <th className="text-left p-2 text-sm font-medium">Template *</th>
                  <th className="text-left p-2 text-sm font-medium">InnoDB Memory *</th>
                  <th className="text-left p-2 text-sm font-medium">Container Memory</th>
                  <th className="text-left p-2 text-sm font-medium">Root Password *</th>
                  <th className="text-left p-2 text-sm font-medium w-10"></th>
                </tr>
              </thead>
              <tbody>
                {containers.map((container) => (
                  <tr key={container.id} className="border-b">
                    <td className="p-2">
                      <Input
                        value={container.clientName}
                        onChange={(e) => updateRow(container.id, 'clientName', e.target.value)}
                        placeholder="Client Name"
                        required
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        value={container.slug}
                        onChange={(e) => updateRow(container.id, 'slug', e.target.value)}
                        placeholder="3306-client-name"
                        required
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        value={container.port}
                        onChange={(e) => updateRow(container.id, 'port', parseInt(e.target.value))}
                        required
                      />
                    </td>
                    <td className="p-2">
                      <Select
                        value={container.templateId}
                        onValueChange={(value) => updateRow(container.id, 'templateId', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {templates.map(template => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-2">
                      <Input
                        value={container.innodbBufferPoolSize}
                        onChange={(e) => updateRow(container.id, 'innodbBufferPoolSize', e.target.value)}
                        placeholder="2G"
                        required
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        value={container.memoryLimit}
                        readOnly
                        className="bg-muted"
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="password"
                        value={container.mysqlRootPassword}
                        onChange={(e) => updateRow(container.id, 'mysqlRootPassword', e.target.value)}
                        placeholder="Password"
                        required
                      />
                    </td>
                    <td className="p-2">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => removeRow(container.id)}
                        disabled={containers.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : `Create ${containers.length} Container${containers.length > 1 ? 's' : ''}`}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
