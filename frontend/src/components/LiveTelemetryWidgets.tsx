import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { liveTelemetryStore } from '../audio/liveTelemetryStore';

/**
 * 50 Hz Line-In RMS level meter updated directly via DOM ref (0 React re-renders/sec).
 */
export const LiveInputMeter: React.FC = React.memo(() => {
  const fillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return liveTelemetryStore.subscribeRms((pct) => {
      if (fillRef.current) {
        fillRef.current.style.width = `${pct.toFixed(1)}%`;
      }
    });
  }, []);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
        GİRİŞ
      </span>
      <div className="meter-track">
        <div ref={fillRef} className="meter-fill" style={{ width: '0%' }} />
      </div>
    </div>
  );
});

/**
 * Isolated frequency / cent deviation readout inside the 3D keyboard overlay.
 * Only this small leaf component re-renders when live pitch frequency updates.
 */
export const LivePitchReadout: React.FC = React.memo(() => {
  const { freqHz, cents } = useSyncExternalStore(
    liveTelemetryStore.subscribePitch,
    liveTelemetryStore.getPitchSnapshot
  );

  return (
    <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: 10 }}>
      <div className="mono" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-h)' }}>
        {freqHz !== null ? `${freqHz.toFixed(1)} Hz` : 'Bekleniyor...'}
      </div>
      <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
        {cents !== null
          ? `Sapma: ${cents >= 0 ? '+' : ''}${cents} cent`
          : 'Tuşa basın veya 3D tuşa tıklayın'}
      </div>
    </div>
  );
});
