'use client';

import { useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import cronstrue from 'cronstrue/i18n';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar } from 'lucide-react';

import cronParser from 'cron-parser';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseExpression = (cronParser as any).parseExpression || cronParser;

interface CronBuilderProps {
  value: string;
  timezone: string;
  onValueChange: (cron: string) => void;
  onTimezoneChange: (timezone: string) => void;
}

type Frequency = 'daily' | 'weekly' | 'monthly' | 'custom';

const TIMEZONES = [
  { value: 'America/Caracas', label: 'Caracas (VET)' },
  { value: 'America/Bogota', label: 'Bogotá (COT)' },
  { value: 'America/Lima', label: 'Lima (PET)' },
  { value: 'America/Santiago', label: 'Santiago (CLT)' },
  { value: 'America/Buenos_Aires', label: 'Buenos Aires (ART)' },
  { value: 'America/Mexico_City', label: 'Ciudad de México (CST)' },
  { value: 'America/New_York', label: 'New York (EST)' },
  { value: 'UTC', label: 'UTC' },
];

const WEEKDAYS = [
  { value: '1', label: 'Lunes' },
  { value: '2', label: 'Martes' },
  { value: '3', label: 'Miércoles' },
  { value: '4', label: 'Jueves' },
  { value: '5', label: 'Viernes' },
  { value: '6', label: 'Sábado' },
  { value: '0', label: 'Domingo' },
];

const parseInitialValue = (cronValue: string) => {
  const parts = cronValue.split(' ');
  if (parts.length !== 5) {
    return {
      frequency: 'daily' as Frequency,
      hour: '2',
      minute: '0',
      dayOfWeek: '1',
      dayOfMonth: '1',
      customCron: '',
    };
  }

  const [min, hr, day, , dow] = parts;

  if (day === '*' && dow === '*') {
    return {
      frequency: 'daily' as Frequency,
      hour: hr,
      minute: min,
      dayOfWeek: '1',
      dayOfMonth: '1',
      customCron: '',
    };
  } else if (day === '*' && dow !== '*') {
    return {
      frequency: 'weekly' as Frequency,
      hour: hr,
      minute: min,
      dayOfWeek: dow,
      dayOfMonth: '1',
      customCron: '',
    };
  } else if (day !== '*' && dow === '*') {
    return {
      frequency: 'monthly' as Frequency,
      hour: hr,
      minute: min,
      dayOfWeek: '1',
      dayOfMonth: day,
      customCron: '',
    };
  } else {
    return {
      frequency: 'custom' as Frequency,
      hour: '2',
      minute: '0',
      dayOfWeek: '1',
      dayOfMonth: '1',
      customCron: cronValue,
    };
  }
};

export function CronBuilder({
  value,
  timezone,
  onValueChange,
  onTimezoneChange,
}: CronBuilderProps) {
  const initialState = parseInitialValue(value || '0 2 * * *');
  const [frequency, setFrequency] = useState<Frequency>(initialState.frequency);
  const [hour, setHour] = useState(initialState.hour);
  const [minute, setMinute] = useState(initialState.minute);
  const [dayOfWeek, setDayOfWeek] = useState(initialState.dayOfWeek);
  const [dayOfMonth, setDayOfMonth] = useState(initialState.dayOfMonth);
  const [customCron, setCustomCron] = useState(initialState.customCron);

  useEffect(() => {
    let newCron = '';

    switch (frequency) {
      case 'daily':
        newCron = `${minute} ${hour} * * *`;
        break;
      case 'weekly':
        newCron = `${minute} ${hour} * * ${dayOfWeek}`;
        break;
      case 'monthly':
        newCron = `${minute} ${hour} ${dayOfMonth} * *`;
        break;
      case 'custom':
        newCron = customCron;
        break;
    }

    if (newCron && newCron !== value) {
      onValueChange(newCron);
    }
  }, [frequency, hour, minute, dayOfWeek, dayOfMonth, customCron, value, onValueChange]);

  const isValidCron = (cron: string): boolean => {
    try {
      parseExpression(cron);
      return true;
    } catch {
      return false;
    }
  };

  const getNextExecutions = (cronExpression: string, tz: string): string[] => {
    if (!cronExpression || !isValidCron(cronExpression)) {
      return [];
    }

    try {
      const interval = parseExpression(cronExpression, {
        tz: tz,
        currentDate: new Date(),
      });

      const nextDates: string[] = [];
      for (let i = 0; i < 3; i++) {
        const nextDate = interval.next().toDate();
        nextDates.push(
          format(nextDate, "dd/MM/yyyy hh:mm a", { locale: es })
        );
      }

      return nextDates;
    } catch {
      return [];
    }
  };

  const nextExecutions = value ? getNextExecutions(value, timezone) : [];

  let cronDescription = '';
  try {
    cronDescription = cronstrue.toString(value, { locale: 'es', use24HourTimeFormat: true });
  } catch {
    cronDescription = 'Expresión cron inválida';
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="frequency">Frecuencia</Label>
          <Select value={frequency} onValueChange={(v) => setFrequency(v as Frequency)}>
            <SelectTrigger id="frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Diario</SelectItem>
              <SelectItem value="weekly">Semanal</SelectItem>
              <SelectItem value="monthly">Mensual</SelectItem>
              <SelectItem value="custom">Personalizado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="timezone">Zona horaria</Label>
          <Select value={timezone} onValueChange={onTimezoneChange}>
            <SelectTrigger id="timezone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>
                  {tz.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {frequency !== 'custom' && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="hour">Hora</Label>
              <Select value={hour} onValueChange={setHour}>
                <SelectTrigger id="hour">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => (
                    <SelectItem key={i} value={i.toString()}>
                      {i.toString().padStart(2, '0')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="minute">Minuto</Label>
              <Select value={minute} onValueChange={setMinute}>
                <SelectTrigger id="minute">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 60 }, (_, i) => (
                    <SelectItem key={i} value={i.toString()}>
                      {i.toString().padStart(2, '0')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {frequency === 'weekly' && (
            <div className="space-y-2">
              <Label htmlFor="dayOfWeek">Día de la semana</Label>
              <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                <SelectTrigger id="dayOfWeek">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEEKDAYS.map((day) => (
                    <SelectItem key={day.value} value={day.value}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {frequency === 'monthly' && (
            <div className="space-y-2">
              <Label htmlFor="dayOfMonth">Día del mes</Label>
              <Select value={dayOfMonth} onValueChange={setDayOfMonth}>
                <SelectTrigger id="dayOfMonth">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 28 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}

      {frequency === 'custom' && (
        <div className="space-y-2">
          <Label htmlFor="customCron">Expresión cron personalizada</Label>
          <Input
            id="customCron"
            value={customCron}
            onChange={(e) => setCustomCron(e.target.value)}
            placeholder="0 2 * * *"
            className={!isValidCron(customCron) && customCron ? 'border-destructive' : ''}
          />
          {!isValidCron(customCron) && customCron && (
            <p className="text-sm text-destructive">Expresión cron inválida</p>
          )}
        </div>
      )}

      <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
        <div className="flex flex-col gap-2">
          <div className="text-sm font-medium text-muted-foreground">Expresión cron:</div>
          <code className="text-sm bg-background border px-3 py-2 rounded-md font-mono">{value}</code>
        </div>
        <div className="text-sm text-muted-foreground leading-relaxed">
          <span className="font-medium">A las</span> {cronDescription.toLowerCase()}
        </div>
      </div>

      {nextExecutions.length > 0 && (
        <div className="space-y-2">
          <Label>Próximas 3 ejecuciones:</Label>
          <ul className="text-sm space-y-1 text-muted-foreground">
            {nextExecutions.map((execution, index) => (
              <li key={index} className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {execution}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
