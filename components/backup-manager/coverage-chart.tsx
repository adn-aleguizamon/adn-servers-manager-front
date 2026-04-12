'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CoverageChartProps {
  data: Array<{
    date: string;
    withBackup: number;
    withoutBackup: number;
  }>;
}

export function CoverageChart({ data }: CoverageChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cobertura de Backups</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="withBackup" fill="#10b981" name="Con Backup" />
            <Bar dataKey="withoutBackup" fill="#ef4444" name="Sin Backup" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
