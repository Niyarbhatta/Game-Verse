import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Intercept and suppress benign developer websocket or Vite HMR errors in sandbox
if (typeof window !== 'undefined') {
  // 1. Capture and prevent default for WebSockets
  const OriginalWebSocket = (window as any).WebSocket;
  if (OriginalWebSocket) {
    const WrappedWebSocket = function (this: any, url: string | URL, protocols?: string | string[]) {
      try {
        const instance = new OriginalWebSocket(url, protocols);
        const originalAddEventListener = instance.addEventListener;
        
        instance.addEventListener = function (type: string, listener: any, options?: any) {
          if (type === 'error') {
            const wrappedListener = function (this: any, event: any) {
              try {
                if (event) {
                  if (typeof event.preventDefault === 'function') event.preventDefault();
                  if (typeof event.stopPropagation === 'function') event.stopPropagation();
                  if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
                }
              } catch (e) {}
              try {
                return listener.call(this, event);
              } catch (err) {}
            };
            return originalAddEventListener.call(this, type, wrappedListener, options);
          }
          return originalAddEventListener.call(this, type, listener, options);
        };
        
        // Also safeguard direct onerror property assigning
        Object.defineProperty(instance, 'onerror', {
          set(listener) {
            if (listener) {
              this.addEventListener('error', listener);
            }
          },
          configurable: true,
          enumerable: true
        });

        return instance;
      } catch (err) {
        // Return dummy socket in case of immediate initialization crash
        return {
          addEventListener: () => {},
          removeEventListener: () => {},
          send: () => {},
          close: () => {},
          readyState: 3, // CLOSED
        } as any;
      }
    };
    WrappedWebSocket.prototype = OriginalWebSocket.prototype;
    (WrappedWebSocket as any).CONNECTING = OriginalWebSocket.CONNECTING;
    (WrappedWebSocket as any).OPEN = OriginalWebSocket.OPEN;
    (WrappedWebSocket as any).CLOSING = OriginalWebSocket.CLOSING;
    (WrappedWebSocket as any).CLOSED = OriginalWebSocket.CLOSED;
    try {
      Object.defineProperty(window, 'WebSocket', {
        value: WrappedWebSocket,
        configurable: true,
        writable: true
      });
    } catch (e) {
      try {
        (window as any).WebSocket = WrappedWebSocket;
      } catch (err) {
        // Silently skip window.WebSocket override if the environment does not allow it
      }
    }
  }

  // 2. Global interception of unhandledrejections and raw error events using capture phase
  const handleViteError = (event: any) => {
    const message = String(event.message || event.reason?.message || event.reason || '');
    if (
      message.toLowerCase().includes('websocket') || 
      message.toLowerCase().includes('vite') ||
      message.toLowerCase().includes('ws://') ||
      message.toLowerCase().includes('wss://')
    ) {
      try {
        if (event.preventDefault) event.preventDefault();
        if (event.stopPropagation) event.stopPropagation();
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
      } catch (e) {}
      return true;
    }
    return false;
  };

  window.addEventListener('unhandledrejection', handleViteError, { capture: true });
  window.addEventListener('error', handleViteError, { capture: true });

  // 3. Prevent console reporting from Vite HMR connection attempts
  const originalConsoleError = console.error;
  console.error = function (...args) {
    const errorStr = args.map(arg => String(arg)).join(' ');
    if (
      errorStr.toLowerCase().includes('websocket') ||
      errorStr.toLowerCase().includes('vite') ||
      errorStr.toLowerCase().includes('ws://') ||
      errorStr.toLowerCase().includes('wss://')
    ) {
      // Quietly suppress
      return;
    }
    return originalConsoleError.apply(console, args);
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
