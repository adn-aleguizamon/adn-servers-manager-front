'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/data-table';
import { jobsColumns } from './jobs-columns';
import { containerCreationService, ContainerCreationJob } from '@/services/container-creation.service';
import { RefreshCw } from 'lucide-react';

export function JobsDataTable() {
  const [jobs, setJobs] = useState<ContainerCreationJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs();
    const interval = setInterval(loadJobs, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadJobs = async () => {
    try {
      const data = await containerCreationService.getJobs();
      setJobs(data);
    } catch (error: any) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <DataTable
      columns={jobsColumns}
      data={jobs}
      searchKey="server.name"
      searchPlaceholder="Buscar por servidor..."
    />
  );
}
