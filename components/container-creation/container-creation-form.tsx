'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash2, Plus, Eye, EyeOff } from 'lucide-react';
import { Server } from '@/services/servers.service';
import { MariaDBTemplate, mariadbTemplatesService } from '@/services/mariadb-templates.service';
import { containerCreationService, ContainerItem } from '@/services/container-creation.service';
import { useToast } from '@/hooks/use-toast';
import { TemplateCombobox } from '@/components/mariadb-templates/template-combobox';
import { TemplateDrawer } from '@/components/mariadb-templates/template-drawer';

interface ContainerCreationFormProps {
  servers: Server[];
  templates: MariaDBTemplate[];
  onCancel: () => void;
  onSuccess: (jobId: string) => void;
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
  const [showTemplateDrawer, setShowTemplateDrawer] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [localTemplates, setLocalTemplates] = useState<MariaDBTemplate[]>(templates);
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

  const handleTemplateCreated = async (templateId: string) => {
    // Recargar templates
    try {
      const data = await mariadbTemplatesService.getAll();
      setLocalTemplates(data);
      
      // Actualizar el primer contenedor con la nueva plantilla
      if (containers.length > 0) {
        updateRow(containers[0].id, 'templateId', templateId);
      }
    } catch (error) {
      console.error('Error al recargar templates:', error);
    }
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

  const handleCreateClick = () => {
    // Validate
    for (const container of containers) {
      if (!container.clientName || !container.slug || !container.port || !container.mysqlRootPassword) {
        toast({
          title: 'Error de Validación',
          description: 'Por favor completa todos los campos requeridos',
          variant: 'destructive',
        });
        return;
      }
    }

    // Mostrar diálogo de confirmación
    setShowConfirmDialog(true);
  };

  const handleConfirmCreate = async () => {
    try {
      setLoading(true);
      setShowConfirmDialog(false);
      
      const job = await containerCreationService.createBatch({
        serverId,
        containers: containers.map(({ id, ...rest }) => rest),
        notifyEmail: notifyEmail || undefined,
        createdBy: 'user',
      });
      
      onSuccess(job.id);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Error al crear el lote',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Configuración del Lote</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="server">Servidor Destino *</Label>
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
              <Label htmlFor="notifyEmail">Email de Notificación (opcional)</Label>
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
            <CardTitle>Contenedores ({containers.length})</CardTitle>
            <Button type="button" size="sm" onClick={addRow}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Fila
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 text-sm font-medium">Nombre Cliente *</th>
                  <th className="text-left p-2 text-sm font-medium">Slug *</th>
                  <th className="text-left p-2 text-sm font-medium">Puerto *</th>
                  <th className="text-left p-2 text-sm font-medium">Plantilla *</th>
                  <th className="text-left p-2 text-sm font-medium">Memoria InnoDB *</th>
                  <th className="text-left p-2 text-sm font-medium">Memoria Contenedor</th>
                  <th className="text-left p-2 text-sm font-medium">Contraseña Root *</th>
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
                        placeholder="Nombre del Cliente"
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
                      <TemplateCombobox
                        templates={localTemplates}
                        value={container.templateId}
                        onValueChange={(value) => updateRow(container.id, 'templateId', value)}
                        onCreateNew={() => setShowTemplateDrawer(true)}
                      />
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
                        onChange={(e) => updateRow(container.id, 'memoryLimit', e.target.value)}
                        placeholder="2.6g"
                      />
                    </td>
                    <td className="p-2">
                      <div className="relative">
                        <Input
                          type={showPasswords[container.id] ? "text" : "password"}
                          value={container.mysqlRootPassword}
                          onChange={(e) => updateRow(container.id, 'mysqlRootPassword', e.target.value)}
                          placeholder="Contraseña"
                          required
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                          onClick={() => setShowPasswords(prev => ({ ...prev, [container.id]: !prev[container.id] }))}
                        >
                          {showPasswords[container.id] ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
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
              Cancelar
            </Button>
            <Button type="button" onClick={handleCreateClick} disabled={loading}>
              {loading ? 'Creando...' : `Crear ${containers.length} Contenedor${containers.length > 1 ? 'es' : ''}`}
            </Button>
          </div>
        </CardContent>
      </Card>

      <TemplateDrawer
        open={showTemplateDrawer}
        onOpenChange={setShowTemplateDrawer}
        onSuccess={handleTemplateCreated}
      />

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Creación de Contenedores</AlertDialogTitle>
            <AlertDialogDescription>
              Estás a punto de crear <strong>{containers.length} contenedor{containers.length > 1 ? 'es' : ''}</strong> en el servidor <strong>{servers.find(s => s.id === serverId)?.name}</strong>.
              <br /><br />
              Esta acción desplegará los contenedores en el servidor remoto. ¿Deseas continuar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmCreate} disabled={loading}>
              {loading ? 'Creando...' : 'Sí, Crear Contenedores'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
