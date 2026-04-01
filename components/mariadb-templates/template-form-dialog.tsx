'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { mariadbTemplatesService, MariaDBTemplate, CreateTemplateDto } from '@/services/mariadb-templates.service';
import { useToast } from '@/hooks/use-toast';

interface TemplateFormDialogProps {
  open: boolean;
  template?: MariaDBTemplate | null;
  onClose: (refresh?: boolean) => void;
}

export function TemplateFormDialog({ open, template, onClose }: TemplateFormDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<CreateTemplateDto>>({
    name: '',
    description: '',
    configContent: '',
    innodbBufferPoolSize: '2G',
    isDefault: false,
    createdBy: 'user',
  });

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        description: template.description || '',
        configContent: template.configContent,
        innodbBufferPoolSize: template.innodbBufferPoolSize,
        isDefault: template.isDefault,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        configContent: `[mysqld]
# InnoDB Settings
innodb_buffer_pool_size = 2G
innodb_log_file_size = 512M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT

# General Settings
max_connections = 200
table_open_cache = 4000
query_cache_size = 0
query_cache_type = 0

# Character Set
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci`,
        innodbBufferPoolSize: '2G',
        isDefault: false,
        createdBy: 'user',
      });
    }
  }, [template, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      if (template) {
        await mariadbTemplatesService.update(template.id, formData);
        toast({
          title: 'Success',
          description: 'Template updated successfully',
        });
      } else {
        await mariadbTemplatesService.create(formData as CreateTemplateDto);
        toast({
          title: 'Success',
          description: 'Template created successfully',
        });
      }
      
      onClose(true);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save template',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{template ? 'Edit Template' : 'Add Template'}</DialogTitle>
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
              <Label htmlFor="innodbBufferPoolSize">InnoDB Buffer Pool Size *</Label>
              <Input
                id="innodbBufferPoolSize"
                value={formData.innodbBufferPoolSize}
                onChange={(e) => setFormData({ ...formData, innodbBufferPoolSize: e.target.value })}
                placeholder="2G"
                required
              />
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

          <div className="space-y-2">
            <Label htmlFor="configContent">my.cnf Configuration *</Label>
            <Textarea
              id="configContent"
              value={formData.configContent}
              onChange={(e) => setFormData({ ...formData, configContent: e.target.value })}
              rows={15}
              className="font-mono text-sm"
              required
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="isDefault"
              checked={formData.isDefault}
              onCheckedChange={(checked) => setFormData({ ...formData, isDefault: checked })}
            />
            <Label htmlFor="isDefault">Set as default template</Label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onClose()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : template ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
