import { StatsCard } from '@/components/backup-manager/stats-card';
import { Database, Server, CheckCircle, AlertTriangle } from 'lucide-react';
import { DashboardStats as DashboardStatsType } from '@/lib/api/backup-manager';

interface DashboardStatsProps {
  stats: DashboardStatsType;
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Total Bases de Datos"
        value={stats.totalDatabases}
        description={`${stats.activeDatabases} activas`}
        icon={Database}
      />
      <StatsCard
        title="Servidores"
        value={stats.totalServers}
        description={`${stats.activeServers} activos`}
        icon={Server}
      />
      <StatsCard
        title="Cobertura de Backups"
        value={`${stats.backupCoverage}%`}
        description={`${stats.databasesWithBackup}/${stats.totalDatabases} con backup`}
        icon={CheckCircle}
        variant={stats.backupCoverage >= 80 ? 'success' : 'warning'}
      />
      <StatsCard
        title="Bases de Datos Críticas"
        value={stats.criticalDatabases}
        description="Requieren atención"
        icon={AlertTriangle}
        variant={stats.criticalDatabases > 0 ? 'destructive' : 'success'}
      />
    </div>
  );
}
