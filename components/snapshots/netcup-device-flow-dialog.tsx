'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Copy, ExternalLink, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { netcupAuthService } from '@/services/netcup-auth.service';
import { toast } from 'sonner';

interface NetcupDeviceFlowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FlowState = 'idle' | 'waiting' | 'success' | 'error' | 'expired' | 'auth-error';

export function NetcupDeviceFlowDialog({ open, onOpenChange }: NetcupDeviceFlowDialogProps) {
  const queryClient = useQueryClient();
  const [flowState, setFlowState] = useState<FlowState>('idle');
  const [userCode, setUserCode] = useState('');
  const [verificationUri, setVerificationUri] = useState('');
  const [deviceCode, setDeviceCode] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [pollingInterval, setPollingInterval] = useState(5000); // Start with 5 seconds
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasStartedRef = useRef(false);

  const startFlowMutation = useMutation({
    mutationFn: () => netcupAuthService.startDeviceFlow(),
    onSuccess: (data) => {
      setUserCode(data.userCode);
      setVerificationUri(data.verificationUri);
      setDeviceCode(data.deviceCode);
      setTimeRemaining(data.expiresIn);
      setFlowState('waiting');
    },
    onError: (error: unknown) => {
      const err = error as { status?: number; message?: string };
      if (err.status === 401 || err.message?.includes('Unauthorized')) {
        setFlowState('auth-error');
      } else {
        toast.error('Error al iniciar el flujo de autenticación');
        setFlowState('error');
      }
    },
  });

  const completeFlowMutation = useMutation({
    mutationFn: () => netcupAuthService.completeDeviceFlow(deviceCode),
    onSuccess: (data) => {
      // Backend responde con { status: 'success' | 'pending' | 'slow_down', message?: string }
      if (data.status === 'success') {
        // Usuario autorizó exitosamente
        setFlowState('success');
        toast.success('¡Conexión con Netcup exitosa!');
        queryClient.invalidateQueries({ queryKey: ['netcup-auth-status'] });
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      } else if (data.status === 'slow_down') {
        // Netcup pide que reduzcamos la frecuencia de polling
        setPollingInterval(10000); // Aumentar a 10 segundos
      } else if (data.status === 'pending') {
        // Mantener el intervalo actual
      }
    },
    onError: (error: unknown) => {
      const err = error as { status?: number; message?: string };
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      
      if (err.message?.includes('expirado')) {
        setFlowState('expired');
      } else if (err.message?.includes('rechazó')) {
        toast.error('Autorización rechazada por el usuario');
        setFlowState('error');
      } else {
        toast.error('Error al completar la autenticación');
        setFlowState('error');
      }
    },
  });

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(userCode);
    toast.success('Código copiado al portapapeles');
  }, [userCode]);

  const openVerificationUrl = useCallback(() => {
    window.open(verificationUri, '_blank');
  }, [verificationUri]);

  // Client-side polling: check if user has authorized
  useEffect(() => {
    if (flowState !== 'waiting' || !deviceCode) {
      return;
    }

    // Start polling immediately
    completeFlowMutation.mutate();
    
    // Then poll at the current interval
    const interval = setInterval(() => {
      completeFlowMutation.mutate();
    }, pollingInterval);
    
    pollingIntervalRef.current = interval;

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowState, deviceCode, pollingInterval]);

  // Countdown timer
  useEffect(() => {
    if (flowState === 'waiting' && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setFlowState('expired');
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [flowState, timeRemaining]);

  // Start the flow when dialog opens (only once)
  useEffect(() => {
    if (open && flowState === 'idle' && !hasStartedRef.current) {
      hasStartedRef.current = true;
      startFlowMutation.mutate();
    }
    
    // Reset when dialog closes
    if (!open) {
      hasStartedRef.current = false;
    }
  }, [open, flowState, startFlowMutation]);

  const handleClose = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    hasStartedRef.current = false;
    setFlowState('idle');
    setUserCode('');
    setVerificationUri('');
    setDeviceCode('');
    setTimeRemaining(0);
    setPollingInterval(5000); // Reset to default
    onOpenChange(false);
  };

  const handleRetry = () => {
    hasStartedRef.current = false;
    setPollingInterval(5000); // Reset to default
    setFlowState('idle');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Conectar con Netcup</DialogTitle>
          <DialogDescription>
            {flowState === 'success' && 'Conexión exitosa con Netcup'}
            {flowState === 'waiting' && 'Sigue los pasos para conectar tu cuenta'}
            {flowState === 'expired' && 'El código ha expirado'}
            {flowState === 'error' && 'Error al conectar con Netcup'}
          </DialogDescription>
        </DialogHeader>

        {startFlowMutation.isPending && (
          <div className="flex flex-col items-center justify-center py-8 gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Iniciando flujo de autenticación...</p>
          </div>
        )}

        {flowState === 'waiting' && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">1. Copia este código:</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-muted px-4 py-3 rounded-md font-mono text-lg text-center">
                  {userCode}
                </div>
                <Button onClick={copyToClipboard} variant="outline" size="icon">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">2. Ve a la página de verificación de Netcup:</p>
              <Button onClick={openVerificationUrl} variant="outline" className="w-full" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" />
                Abrir Netcup SCP
              </Button>
              <p className="text-xs text-muted-foreground mt-1 break-all">{verificationUri}</p>
            </div>

            <div>
              <p className="text-sm font-medium">3. Ingresa el código y autoriza la aplicación</p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Esperando autorización...</span>
              </div>
              <span className="text-sm font-medium">
                Expira en {formatTime(timeRemaining)}
              </span>
            </div>

            <Button onClick={handleClose} variant="outline" className="w-full">
              Cancelar
            </Button>
          </div>
        )}

        {flowState === 'success' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center py-6 gap-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <div className="text-center">
                <p className="font-medium text-lg">¡Conexión exitosa!</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Tu cuenta de Netcup está conectada.
                  <br />
                  Los snapshots automáticos están listos.
                </p>
              </div>
            </div>
            <Button onClick={handleClose} className="w-full">
              Cerrar
            </Button>
          </div>
        )}

        {flowState === 'expired' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center py-6 gap-4">
              <XCircle className="h-16 w-16 text-destructive" />
              <div className="text-center">
                <p className="font-medium text-lg">Código expirado</p>
                <p className="text-sm text-muted-foreground mt-1">
                  El código de verificación ha expirado.
                  <br />
                  Por favor, intenta nuevamente.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleRetry} className="flex-1">
                Reintentar
              </Button>
              <Button onClick={handleClose} variant="outline" className="flex-1">
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {flowState === 'auth-error' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center justify-center py-6 gap-4">
              <XCircle className="h-16 w-16 text-destructive" />
              <div className="text-center">
                <p className="font-medium text-lg">Autenticación requerida</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Tu sesión ha expirado o no tienes permisos suficientes.
                  <br />
                  Por favor, inicia sesión nuevamente.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => window.location.href = '/signin'}
                className="flex-1"
              >
                Iniciar sesión
              </Button>
              <Button onClick={handleClose} variant="outline" className="flex-1">
                Cerrar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
