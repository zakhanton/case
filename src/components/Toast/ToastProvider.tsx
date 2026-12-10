import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { Toast, type ToastProps } from './Toast';

export type ToastOptions = Pick<ToastProps, 'variant' | 'message' | 'action' | 'duration' | 'closeLabel' | 'onClose'>;

interface ToastApi {
  /** Shows a toast; returns its id. */
  show: (options: ToastOptions) => number;
  /** Closes a toast by id. */
  close: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Shows toasts from anywhere under a `ToastProvider`: `const toast = useToast(); toast.show({ ... })`. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast must be used inside a ToastProvider');
  return api;
}

export interface ToastProviderProps {
  children?: ReactNode;
  /** Most toasts on screen at once; the oldest closes when a new one would exceed it. Default 3. */
  max?: number;
  /**
   * `page` (default): fixed to the top center of the window. `parent`: absolute in the nearest
   * `relative` parent (for previews and stories).
   */
  position?: 'page' | 'parent';
}

/** Holds the toast stack: top center, `xxl` from the top, newest on top, `gap-l` apart. Wrap the app once. */
export function ToastProvider({ children, max = 3, position = 'page' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<(ToastOptions & { id: number })[]>([]);
  const next = useRef(1);

  const close = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback(
    (options: ToastOptions) => {
      const id = next.current++;
      setToasts((list) => [{ ...options, id }, ...list].slice(0, max));
      return id;
    },
    [max],
  );
  const api = useMemo(() => ({ show, close }), [show, close]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className={clsx(
          'pointer-events-none inset-x-xxl top-xxl z-50 flex flex-col items-center gap-l',
          position === 'page' ? 'fixed' : 'absolute',
        )}
      >
        {toasts.map(({ id, onClose, ...props }) => (
          <Toast
            key={id}
            {...props}
            onClose={() => {
              close(id);
              onClose?.();
            }}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
