'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search } from 'lucide-react';
import { serversService } from '@/services/servers.service';

interface TableFiltersProps {
  onFiltersChange: (filters: Record<string, unknown>) => void;
}

export function TableFilters({ onFiltersChange }: TableFiltersProps) {
  const [name, setName] = useState('');
  const [port, setPort] = useState('');
  const [serverId, setServerId] = useState('');
  const [status, setStatus] = useState('');
  const [monitoringEnabled, setMonitoringEnabled] = useState('');
  const [backupEnabled, setBackupEnabled] = useState('');

  const { data: serversData } = useQuery({
    queryKey: ['servers'],
    queryFn: () => serversService.getAll(),
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const filters: Record<string, unknown> = {};
      
      if (name) filters.search = name;
      if (port) filters.port = parseInt(port, 10);
      if (serverId && serverId !== 'all') filters.containerId = serverId;
      if (status && status !== 'all') filters.status = status;
      if (monitoringEnabled && monitoringEnabled !== 'all') filters.monitoringEnabled = monitoringEnabled;
      if (backupEnabled && backupEnabled !== 'all') filters.backupEnabled = backupEnabled;

      onFiltersChange(filters);
    }, 300);

    return () => clearTimeout(timer);
  }, [name, port, serverId, status, monitoringEnabled, backupEnabled, onFiltersChange]);

  return (
    <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="name-filter" className="text-xs font-medium">Nombre</Label>
          <div className="relative">
            <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
            <Input
              id="name-filter"
              placeholder="Buscar..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-8 h-9 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="server-filter" className="text-xs font-medium">Servidor Físico</Label>
          <Select value={serverId} onValueChange={setServerId}>
            <SelectTrigger id="server-filter" className="h-9 text-sm w-full">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {serversData?.map((server) => (
                <SelectItem key={server.id} value={server.id}>
                  {server.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="port-filter" className="text-xs font-medium">Puerto</Label>
          <Input
            id="port-filter"
            type="number"
            placeholder="3306"
            value={port}
            onChange={(e) => setPort(e.target.value)}
            className="h-9 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="status-filter" className="text-xs font-medium">Estado</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="status-filter" className="h-9 text-sm w-full">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Activo</SelectItem>
              <SelectItem value="inactive">Inactivo</SelectItem>
              <SelectItem value="maintenance">Mantenimiento</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="monitoring-filter" className="text-xs font-medium">Monitoreo</Label>
          <Select value={monitoringEnabled} onValueChange={setMonitoringEnabled}>
            <SelectTrigger id="monitoring-filter" className="h-9 text-sm w-full">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="true">Activo</SelectItem>
              <SelectItem value="false">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="backup-filter" className="text-xs font-medium">Backup</Label>
          <Select value={backupEnabled} onValueChange={setBackupEnabled}>
            <SelectTrigger id="backup-filter" className="h-9 text-sm w-full">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="true">Activo</SelectItem>
              <SelectItem value="false">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
