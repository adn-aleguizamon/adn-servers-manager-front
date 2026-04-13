import { useEffect, useRef, useState } from 'react';

interface UseSSEOptions {
  onMessage?: (data: any) => void;
  onError?: (error: Event) => void;
  onOpen?: () => void;
  reconnect?: boolean;
  reconnectInterval?: number;
}

export function useSSE<T = any>(
  url: string | null,
  options: UseSSEOptions = {}
) {
  const {
    onMessage,
    onError,
    onOpen,
    reconnect = true,
    reconnectInterval = 3000,
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Event | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!url) {
      console.log('[useSSE] No URL provided, skipping connection');
      return;
    }

    console.log('[useSSE] Connecting to:', url);

    const connect = () => {
      try {
        console.log('[useSSE] Creating EventSource for:', url);
        const eventSource = new EventSource(url);
        eventSourceRef.current = eventSource;

        eventSource.onopen = () => {
          console.log('[useSSE] Connection opened');
          setIsConnected(true);
          setError(null);
          onOpen?.();
        };

        eventSource.onmessage = (event) => {
          console.log('[useSSE] Message received:', event.data);
          try {
            const parsedData = JSON.parse(event.data);
            setData(parsedData);
            onMessage?.(parsedData);
          } catch (err) {
            console.error('[useSSE] Error parsing SSE data:', err);
          }
        };

        eventSource.onerror = (err) => {
          console.error('[useSSE] Connection error:', err);
          setIsConnected(false);
          setError(err);
          onError?.(err);
          eventSource.close();

          if (reconnect) {
            console.log(`[useSSE] Reconnecting in ${reconnectInterval}ms...`);
            reconnectTimeoutRef.current = setTimeout(() => {
              connect();
            }, reconnectInterval);
          }
        };
      } catch (err) {
        console.error('[useSSE] Error creating EventSource:', err);
      }
    };

    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [url, reconnect, reconnectInterval, onMessage, onError, onOpen]);

  const close = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    setIsConnected(false);
  };

  return {
    data,
    error,
    isConnected,
    close,
  };
}
