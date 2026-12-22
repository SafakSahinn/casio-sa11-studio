import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastKind = 'info' | 'ok' | 'warn' | 'error';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

type Listener = (items: ToastItem[]) => void;

let nextToastId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
  for (const fn of listeners) fn(toasts);
}

export function showToast(message: string, kind: ToastKind = 'info', durationMs = 4500): void {
  const id = nextToastId++;
  toasts = [...toasts.slice(-3), { id, message, kind }];
  emit();
  if (typeof window !== 'undefined' && durationMs > 0) {
    window.setTimeout(() => dismissToast(id), durationMs);
  }
}

export function dismissToast(id: number): void {
  const next = toasts.filter((t) => t.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

export const ToastHost: React.FC = React.memo(() => {
  const [items, setItems] = useState<ToastItem[]>(toasts);

  useEffect(() => {
    listeners.add(setItems);
    setItems(toasts);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 18,
        right: 18,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 380,
        pointerEvents: 'none',
      }}
    >
      {items.map((t) => {
        const borderColor =
          t.kind === 'error'
            ? 'var(--danger)'
            : t.kind === 'warn'
              ? 'var(--warn)'
              : t.kind === 'ok'
                ? 'var(--ok)'
                : 'var(--accent)';
        return (
          <div
            key={t.id}
            style={{
              pointerEvents: 'auto',
              background: 'var(--card-bg)',
              color: 'var(--text-h)',
              border: `1.5px solid ${borderColor}`,
              borderLeftWidth: 4,
              borderRadius: 10,
              padding: '10px 12px',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 9,
              fontSize: 13,
              lineHeight: 1.45,
            }}
          >
            {t.kind === 'error' || t.kind === 'warn' ? (
              <AlertTriangle size={16} color={borderColor} style={{ flexShrink: 0, marginTop: 1 }} />
            ) : t.kind === 'ok' ? (
              <CheckCircle2 size={16} color={borderColor} style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
              <Info size={16} color={borderColor} style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <div style={{ flex: 1, whiteSpace: 'pre-line' }}>{t.message}</div>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Kapat"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--muted)',
                cursor: 'pointer',
                padding: 2,
                lineHeight: 1,
              }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
});
