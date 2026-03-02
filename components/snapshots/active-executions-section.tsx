'use client';

import { useActiveExecutions } from '@/hooks/use-active-executions';
import { ActiveExecutionCard } from './active-execution-card';
import { ActiveExecutionsSkeleton } from './active-executions-skeleton';
import { Zap } from 'lucide-react';

export function ActiveExecutionsSection() {
  const { data, isLoading } = useActiveExecutions();

  if (isLoading) {
    return <ActiveExecutionsSkeleton />;
  }

  const activeExecutions = data?.data || [];

  if (activeExecutions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">
          Ejecuciones en curso ({activeExecutions.length})
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {activeExecutions.map((execution) => (
          <ActiveExecutionCard key={execution.id} execution={execution} />
        ))}
      </div>
    </div>
  );
}
