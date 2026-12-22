import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastKind = 'info' | 'ok' | 'warn' | 'error';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  durationMs: number;
}

type Listener = (items: ToastItem[]) => void;

let nextToastId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();
const timers = new Map<number, number>();

function emit() {
  for (const fn of listeners) fn(toasts);
}

function scheduleDismiss(id: number, durationMs: number): void {
  if (typeof window === 'undefined' || durationMs <= 0) return;
  const existing = timers.get(id);
  if (existing !== undefined) window.clearTimeout(existing);
  const tid = window.setTimeout(() => {
    timers.delete(id);
    dismissToast(id);
  }, durationMs);
  timers.set(id, tid);
}

function pauseToastTimer(id: number): void {
  const existing = timers.get(id);
  if (existing !== undefined) {
    window.clearTimeout(existing);
    timers.delete(id);
  }
}

export function showToast(message: string, kind: ToastKind = 'info', durationMs?: number): void {
  const resolvedDuration = durationMs ?? (kind === 'error' ? 7500 : 4500);
  const id = nextToastId++;
  toasts = [...toasts.slice(-3), { id, message, kind, durationMs: resolvedDuration }];
  emit();
  scheduleDismiss(id, resolvedDuration);
}

export function dismissToast(id: number): void {
  pauseToastTimer(id);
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
        const isAlert = t.kind === 'error' || t.kind === 'warn';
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
            role={isAlert ? 'alert' : 'status'}
            aria-live={t.kind === 'error' ? 'assertive' : 'polite'}
            onMouseEnter={() => pauseToastTimer(t.id)}
            onMouseLeave={() => scheduleDismiss(t.id, Math.min(t.durationMs, 3500))}
            onFocus={() => pauseToastTimer(t.id)}
            onBlur={() => scheduleDismiss(t.id, Math.min(t.durationMs, 3500))}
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
            {isAlert ? (
              <AlertTriangle size={16} color={borderColor} style={{ flexShrink: 0, marginTop: 1 }} />
            ) : t.kind === 'ok' ? (
              <CheckCircle2 size={16} color={borderColor} style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
              <Info size={16} color={borderColor} style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <div style={{ flex: 1, whiteSpace: 'pre-line' }}>{t.message}</div>
            <button
              type="button"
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
