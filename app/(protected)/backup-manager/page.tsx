'use client';

import { useQuery } from '@tanstack/react-query';
import { getDashboardStats, getCriticalDatabases, getRecentActivity } from '@/lib/api/backup-manager';
import { DashboardStats } from './_components/dashboard-stats';
import { CoverageChart } from './_components/coverage-chart';
import { HealthTrendChart } from './_components/health-trend-chart';
import { CriticalDatabasesTable } from './_components/critical-databases-table';
import { RecentActivity } from './_components/recent-activity';
import { QuickActions } from './_components/quick-actions';
import { Skeleton } from '@/components/ui/skeleton';

export default function BackupManagerDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
    refetchInterval: 30000,
  });

  const { data: criticalDbs } = useQuery({
    queryKey: ['critical-databases'],
    queryFn: getCriticalDatabases,
  });

  const { data: recentActivity } = useQuery({
    queryKey: ['recent-activity'],
    queryFn: () => getRecentActivity({ limit: 10 }),
  });

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Vista general del sistema de backups
          </p>
        </div>
        <QuickActions />
      </div>

      {stats && <DashboardStats stats={stats} />}

      <div className="grid md:grid-cols-2 gap-6">
        <CoverageChart data={stats?.coverageHistory} />
        <HealthTrendChart data={stats?.healthHistory} />
      </div>

      {criticalDbs && criticalDbs.length > 0 && (
        <CriticalDatabasesTable databases={criticalDbs} />
      )}

      {recentActivity && <RecentActivity activities={recentActivity} />}
    </div>
  );
}
