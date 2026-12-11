import { useEffect, useRef, useState, useCallback } from 'react';
import { getAccessToken } from '../services/apiClient';
import { CONFIG } from '../config';

interface UseWebSocketOptions {
  onMessage?: (data: any) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (event: Event) => void;
  autoConnect?: boolean;
}

export function useWebSocket(endpointPath: string, options: UseWebSocketOptions = {}) {
  const { onMessage, onOpen, onClose, onError, autoConnect = true } = options;
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    const token = getAccessToken();
    if (!token || !endpointPath) return;

    // Normalize base URL and path cleanly without path duplication
    let wsBase = CONFIG.WS_BASE_URL.replace(/\/+$/, '');
    let cleanPath = endpointPath.replace(/^\/+/, '');

    // Strip leading 'ws/' if wsBase already includes '/ws'
    while (wsBase.endsWith('/ws') && cleanPath.startsWith('ws/')) {
      cleanPath = cleanPath.substring(3).replace(/^\/+/, '');
    }

    const url = `${wsBase}/${cleanPath}?token=${encodeURIComponent(token)}`;

    try {
      const socket = new WebSocket(url);
      socketRef.current = socket;

      socket.onopen = () => {
        setIsConnected(true);
        if (onOpen) onOpen();
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (onMessage) onMessage(payload);
        } catch {
          if (onMessage) onMessage(event.data);
        }
      };

      socket.onclose = () => {
        setIsConnected(false);
        if (onClose) onClose();
      };

      socket.onerror = (evt) => {
        if (onError) onError(evt);
      };
    } catch (err) {
      console.warn('WebSocket connection error:', err);
    }
  }, [endpointPath, onMessage, onOpen, onClose, onError]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const sendMessage = useCallback((data: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      const payload = typeof data === 'string' ? data : JSON.stringify(data);
      socketRef.current.send(payload);
    }
  }, []);

  useEffect(() => {
    if (autoConnect) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return { isConnected, sendMessage, connect, disconnect };
}
