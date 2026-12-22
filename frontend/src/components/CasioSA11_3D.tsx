import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SA11_KEYS, SA11Key } from '../data/sa11Data';
import type { VolumeEstimate } from '../audio/audioEngine';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  Keyboard,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  Volume2,
} from 'lucide-react';
import { LivePitchReadout } from './LiveTelemetryWidgets';
import {
  buildSA11KeyboardScene,
  CAMERA_PRESET_COORDS,
  CameraPreset,
  createKeyLabelTexture,
  createTopPanelTexture,
  disposeSceneResources,
  KeyMeshEntry,
  VolButtonsEntry,
} from './sa11SceneBuilder';

interface CasioSA11_3DProps {
  activeMidiNotes: number[]; // Notes currently pressed (real keyboard audio OR virtual click) -> RED!
  targetMidiNote?: number | null; // Single target note for education mode -> BLUE highlight
  targetMidiNotes?: number[]; // Multi-note chord targets -> BLUE highlight on all chord keys
  selectedToneCode: string; // "00".."99"
  detectedNoteLabel: string | null;
  isLineInConnected: boolean;
  octaveShift: number;
  tuningCents: number;
  isCalibrating: boolean;
  calibrationProgress: number;
  showKeyLabels: boolean;
  isPinned?: boolean;
  onTogglePin?: () => void;
  polyphonicMode?: boolean;
  onTogglePolyphonicMode?: () => void;
  physicalVolEstimate?: VolumeEstimate | null;
  volFlashDir?: 'up' | 'down' | 'beep' | null;
  volEventLabel?: string | null;
  autoGainEnabled?: boolean;
  onToggleAutoGain?: () => void;
  learnedBeepHz?: number | null;
  isLearningBeep?: boolean;
  onStartLearnBeep?: () => void;
  onClearLearnedBeep?: () => void;
  isCalibratingVolMax?: boolean;
  onStartCalibrateVolMax?: () => void;
  onToggleKeyLabels: () => void;
  onOctaveShiftChange: (shift: number) => void;
  onResetTuning?: () => void;
  onStartCalibration: () => void;
  onVirtualKeyPress: (key: SA11Key) => void;
  onVirtualKeyRelease: (key: SA11Key) => void;
  onToneDigitClick?: (digit: number) => void;
}

export const CasioSA11_3D: React.FC<CasioSA11_3DProps> = React.memo(
  ({
    activeMidiNotes,
    targetMidiNote = null,
    targetMidiNotes,
    selectedToneCode,
    detectedNoteLabel,
    isLineInConnected,
    octaveShift,
    tuningCents,
    isCalibrating,
    calibrationProgress,
    showKeyLabels,
    isPinned: controlledPinned,
    onTogglePin,
    polyphonicMode = false,
    onTogglePolyphonicMode,
    physicalVolEstimate = null,
    volFlashDir = null,
    volEventLabel = null,
    autoGainEnabled = true,
    onToggleAutoGain,
    learnedBeepHz = null,
    isLearningBeep = false,
    onStartLearnBeep,
    onClearLearnedBeep,
    isCalibratingVolMax = false,
    onStartCalibrateVolMax,
    onToggleKeyLabels,
    onOctaveShiftChange,
    onResetTuning,
    onStartCalibration,
    onVirtualKeyPress,
    onVirtualKeyRelease,
    onToneDigitClick,
  }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const keyMeshesRef = useRef<Map<number, KeyMeshEntry>>(new Map());
    const labelMeshesRef = useRef<Array<{ mesh: THREE.Mesh; key: SA11Key }>>([]);
    const panelMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const activeNotesRef = useRef<Set<number>>(new Set());
    const targetNotesRef = useRef<Set<number>>(new Set());
    const volFlashRef = useRef<'up' | 'down' | 'beep' | null>(null);
    const volButtonsRef = useRef<VolButtonsEntry | null>(null);
    const [webglContextLost, setWebglContextLost] = useState<boolean>(false);
    const pressedMouseMidiRef = useRef<number | null>(null);
    const callbacksRef = useRef({ onVirtualKeyPress, onVirtualKeyRelease, onToneDigitClick });
    const [camPreset, setCamPreset] = useState<CameraPreset>('top');
    const [internalPinned, setInternalPinned] = useState<boolean>(true);
    const isPinned = controlledPinned ?? internalPinned;
    const handleTogglePin = () => {
      if (onTogglePin) {
        onTogglePin();
      } else {
        setInternalPinned((p) => !p);
      }
    };
    const [isHidden, setIsHidden] = useState<boolean>(false);
    const [showStageSettings, setShowStageSettings] = useState<boolean>(false);
    const [showShortcuts, setShowShortcuts] = useState<boolean>(false);
    const [stageHeight, setStageHeight] = useState<number>(() => {
      try {
        const raw = localStorage.getItem('sa11_stage_height_v1');
        if (raw) {
          const parsed = Number(raw);
          if (Number.isFinite(parsed) && parsed >= 130 && parsed <= 580) return parsed;
        }
      } catch {
        // ignore storage errors
      }
      return 215;
    });
    const [isResizing, setIsResizing] = useState<boolean>(false);
    const resizeCleanupRef = useRef<(() => void) | null>(null);

    useEffect(() => {
      try {
        localStorage.setItem('sa11_stage_height_v1', String(Math.round(stageHeight)));
      } catch {
        // ignore storage errors
      }
    }, [stageHeight]);

    useEffect(() => {
      if (!showShortcuts && !showStageSettings) return;
      const onKeyDown = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape') {
          setShowShortcuts(false);
          setShowStageSettings(false);
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [showShortcuts, showStageSettings]);

    useEffect(() => {
      return () => {
        resizeCleanupRef.current?.();
        resizeCleanupRef.current = null;
      };
    }, []);

    const handleResizeStart = (ev: React.PointerEvent<HTMLDivElement>) => {
      ev.preventDefault();
      resizeCleanupRef.current?.();
      setIsHidden(false);
      setIsResizing(true);
      const startY = ev.clientY;
      const startH = stageHeight;

      const onMove = (moveEv: PointerEvent) => {
        const nextH = Math.max(130, Math.min(580, startH + (moveEv.clientY - startY)));
        setStageHeight(nextH);
      };

      const onUp = () => {
        setIsResizing(false);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        resizeCleanupRef.current = null;
      };

      resizeCleanupRef.current = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    };

    callbacksRef.current = { onVirtualKeyPress, onVirtualKeyRelease, onToneDigitClick };

    // Keep refs synced for animation loop
    useEffect(() => {
      activeNotesRef.current = new Set(activeMidiNotes);
    }, [activeMidiNotes]);

    useEffect(() => {
      const next = new Set<number>(targetMidiNotes ?? []);
      if (targetMidiNote !== null && targetMidiNote !== undefined) {
        next.add(targetMidiNote);
      }
      targetNotesRef.current = next;
    }, [targetMidiNote, targetMidiNotes]);

    useEffect(() => {
      volFlashRef.current = volFlashDir;
    }, [volFlashDir]);

    // Toggle 3D key note labels visibility instantly (white + black keys)
    useEffect(() => {
      for (const item of labelMeshesRef.current) {
        item.mesh.visible = showKeyLabels;
      }
    }, [showKeyLabels]);

    // Keep 3D white & black key note decals synced with octaveShift (-1 / 0 / +1)
    useEffect(() => {
      labelMeshesRef.current.forEach(({ mesh: lbl, key: k }) => {
        const shiftedOct = Math.floor((k.midi + octaveShift * 12) / 12) - 1;
        const noteBase = k.note.replace(/\d+$/, '');
        const mat = lbl.material as THREE.MeshBasicMaterial;
        const oldTex = mat.map;
        mat.map = createKeyLabelTexture(`${noteBase}${shiftedOct}`, k.solfege, k.isBlack);
        mat.needsUpdate = true;
        oldTex?.dispose();
      });
    }, [octaveShift]);

    // Pause/resume WebGL animation loop cleanly when 3D stage is hidden to save GPU/battery
    const isHiddenRef = useRef<boolean>(isHidden);
    const resumeAnimRef = useRef<(() => void) | null>(null);
    useEffect(() => {
      isHiddenRef.current = isHidden;
      if (!isHidden) {
        resumeAnimRef.current?.();
      }
    }, [isHidden]);

    // Update top panel printed texture when selectedToneCode changes
    useEffect(() => {
      if (panelMatRef.current) {
        const oldTex = panelMatRef.current.map;
        panelMatRef.current.map = createTopPanelTexture(selectedToneCode);
        panelMatRef.current.needsUpdate = true;
        oldTex?.dispose();
      }
    }, [selectedToneCode]);

    // Move camera to preset
    const applyCameraPreset = (preset: CameraPreset) => {
      setCamPreset(preset);
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      if (!cam || !ctrl) return;
      const coords = CAMERA_PRESET_COORDS[preset];
      cam.position.set(...coords.pos);
      ctrl.target.set(...coords.target);
      ctrl.update();
    };

    const initialScenePropsRef = useRef({ selectedToneCode, showKeyLabels, octaveShift });

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const width = el.clientWidth || 900;
      const height = el.clientHeight || 330;

      const scene = new THREE.Scene();
      const syncSceneBg = () => {
        const isDark = document.documentElement.dataset.theme === 'dark';
        scene.background = new THREE.Color(isDark ? '#131a26' : '#f5f7fb');
      };
      syncSceneBg();
      const themeObserver = new MutationObserver(syncSceneBg);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
      camera.position.set(0.0, 3.85, 1.15);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      el.appendChild(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 1.8;
      controls.maxDistance = 7.5;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.target.set(0, 0, 0.12);
      controls.update();
      controlsRef.current = controls;

      const initProps = initialScenePropsRef.current;
      const built = buildSA11KeyboardScene(scene, initProps.selectedToneCode, initProps.showKeyLabels);
      panelMatRef.current = built.panelMat;
      volButtonsRef.current = built.volButtons;
      const keyMap = built.keyMap;
      keyMeshesRef.current = keyMap;
      labelMeshesRef.current = built.labelMeshes;
      if (initProps.octaveShift !== 0) {
        built.labelMeshes.forEach(({ mesh: lbl, key: k }) => {
          const shiftedOct = Math.floor((k.midi + initProps.octaveShift * 12) / 12) - 1;
          const noteBase = k.note.replace(/\d+$/, '');
          const mat = lbl.material as THREE.MeshBasicMaterial;
          const oldTex = mat.map;
          mat.map = createKeyLabelTexture(`${noteBase}${shiftedOct}`, k.solfege, k.isBlack);
          mat.needsUpdate = true;
          oldTex?.dispose();
        });
      }
      const { clickableMeshes, clickableToneBtns } = built;

      // Raycasting for clicking 3D keys & 3D TONE 0-9 buttons
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const allInteractables: THREE.Mesh[] = [...clickableMeshes, ...clickableToneBtns];

      const getHitObject = (ev: PointerEvent): THREE.Mesh | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(allInteractables, false);
        return hits.length > 0 ? (hits[0].object as THREE.Mesh) : null;
      };

      const toneBtnTimers = new Map<number, number>();

      const onPointerDown = (ev: PointerEvent) => {
        const hit = getHitObject(ev);
        if (!hit) return;

        if (typeof hit.userData.toneDigit === 'number') {
          const digit = hit.userData.toneDigit as number;
          const baseY = typeof hit.userData.baseY === 'number' ? (hit.userData.baseY as number) : 0.252;
          const mat = hit.material as THREE.MeshStandardMaterial;
          const prevTimer = toneBtnTimers.get(digit);
          if (prevTimer !== undefined) {
            window.clearTimeout(prevTimer);
          }
          // Brief physical press + blue flash animation (always restores constant baseY so double-clicks never sink!)
          hit.position.y = baseY - 0.015;
          mat.color.set('#3d5afe');
          const id = window.setTimeout(() => {
            toneBtnTimers.delete(digit);
            hit.position.y = baseY;
            mat.color.set('#3b404c');
          }, 160);
          toneBtnTimers.set(digit, id);
          callbacksRef.current.onToneDigitClick?.(digit);
          return;
        }

        if (typeof hit.userData.midi === 'number') {
          ev.stopPropagation();
          const midi = hit.userData.midi as number;
          controls.enabled = false;
          // Release any previously held mouse key before pressing the new one
          if (pressedMouseMidiRef.current !== null && pressedMouseMidiRef.current !== midi) {
            const prev = SA11_KEYS.find((x) => x.midi === pressedMouseMidiRef.current);
            if (prev) callbacksRef.current.onVirtualKeyRelease(prev);
          }
          pressedMouseMidiRef.current = midi;
          const found = SA11_KEYS.find((x) => x.midi === midi);
          if (found) callbacksRef.current.onVirtualKeyPress(found);
        }
      };

      const onPointerUp = () => {
        if (pressedMouseMidiRef.current !== null) {
          const found = SA11_KEYS.find((x) => x.midi === pressedMouseMidiRef.current);
          pressedMouseMidiRef.current = null;
          if (found) callbacksRef.current.onVirtualKeyRelease(found);
        }
        controls.enabled = true;
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      window.addEventListener('blur', onPointerUp);

      // Resize observer
      const ro = new ResizeObserver(() => {
        if (!el) return;
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      });
      ro.observe(el);

      // Colors for key & VOL button states
      const colorWhiteIdle = new THREE.Color('#fdfdfd');
      const colorBlackIdle = new THREE.Color('#18191d');
      const colorRedActive = new THREE.Color('#eb5757');
      const colorRedEmissive = new THREE.Color('#dc2626');
      const colorTargetBlue = new THREE.Color('#3d5afe');
      const colorTargetEmissive = new THREE.Color('#2563eb');
      const colorBtnIdle = new THREE.Color('#3b404c');
      const colorVolDown = new THREE.Color('#f59e0b');
      const colorVolUp = new THREE.Color('#2f9e6e');
      const colorZero = new THREE.Color('#000000');

      let rafId = 0;
      let disposed = false;
      let contextLost = false;

      const onContextLost = (ev: Event) => {
        ev.preventDefault();
        contextLost = true;
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        setWebglContextLost(true);
      };

      const onContextRestored = () => {
        contextLost = false;
        setWebglContextLost(false);
        if (panelMatRef.current) {
          panelMatRef.current.needsUpdate = true;
        }
        if (!disposed && !isHiddenRef.current && rafId === 0) {
          animate();
        }
      };

      renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

      const animate = () => {
        if (disposed || isHiddenRef.current || contextLost) {
          rafId = 0;
          return;
        }
        rafId = requestAnimationFrame(animate);
        const activeSet = activeNotesRef.current;
        const targetSet = targetNotesRef.current;

        // Animate 3D physical VOLUME - / + buttons when hardware volume changes or confirmation beep is detected
        const vb = volButtonsRef.current;
        if (vb) {
          const dir = volFlashRef.current;
          const downOn = dir === 'down' || dir === 'beep';
          const upOn = dir === 'up' || dir === 'beep';
          vb.downMesh.position.y += ((downOn ? 0.236 : 0.252) - vb.downMesh.position.y) * 0.35;
          vb.upMesh.position.y += ((upOn ? 0.236 : 0.252) - vb.upMesh.position.y) * 0.35;
          vb.downMat.color.copy(downOn ? colorVolDown : colorBtnIdle);
          vb.downMat.emissive.copy(downOn ? colorVolDown : colorZero);
          vb.downMat.emissiveIntensity = downOn ? 0.65 : 0;
          vb.upMat.color.copy(upOn ? colorVolUp : colorBtnIdle);
          vb.upMat.emissive.copy(upOn ? colorVolUp : colorZero);
          vb.upMat.emissiveIntensity = upOn ? 0.65 : 0;
        }

        keyMap.forEach((entry, midi) => {
          const isPressed = activeSet.has(midi);
          const isTarget = !isPressed && targetSet.has(midi);

          // Smooth physical key depression
          const targetRotX = isPressed ? 0.085 : 0.0;
          entry.pivot.rotation.x += (targetRotX - entry.pivot.rotation.x) * 0.35;

          if (isPressed) {
            // IMMEDIATE RED ILLUMINATION!
            entry.material.color.copy(colorRedActive);
            entry.material.emissive.copy(colorRedEmissive);
            entry.material.emissiveIntensity = 0.72;
          } else if (isTarget) {
            entry.material.color.copy(colorTargetBlue);
            entry.material.emissive.copy(colorTargetEmissive);
            entry.material.emissiveIntensity = 0.42;
          } else {
            entry.material.color.copy(entry.isBlack ? colorBlackIdle : colorWhiteIdle);
            entry.material.emissive.copy(colorZero);
            entry.material.emissiveIntensity = 0;
          }
        });

        controls.update();
        renderer.render(scene, camera);
      };
      resumeAnimRef.current = () => {
        if (!disposed && !isHiddenRef.current && rafId === 0) {
          animate();
        }
      };
      if (!isHiddenRef.current) animate();

      return () => {
        disposed = true;
        resumeAnimRef.current = null;
        if (rafId !== 0) cancelAnimationFrame(rafId);
        ro.disconnect();
        themeObserver.disconnect();
        onPointerUp();
        for (const timerId of toneBtnTimers.values()) {
          window.clearTimeout(timerId);
        }
        toneBtnTimers.clear();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored, false);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('blur', onPointerUp);

        disposeSceneResources(scene);

        keyMeshesRef.current.clear();
        labelMeshesRef.current = [];
        volButtonsRef.current = null;
        panelMatRef.current = null;
        cameraRef.current = null;
        controlsRef.current = null;

        controls.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === el) {
          el.removeChild(renderer.domElement);
        }
      };
    }, []);

    return (
      <div
        className="stage-card"
        style={
          isPinned
            ? {
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.07), 0 0 0 1px rgba(15, 23, 42, 0.05)',
              }
            : undefined
        }
      >
        <div className="stage-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', minWidth: 0 }}>
            <span
              style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)', letterSpacing: '-0.2px' }}
            >
              Casio SA-11
            </span>
            <span className={`chip ${isLineInConnected ? 'ok' : ''}`} style={{ fontSize: 11 }}>
              <span className={`dot ${isLineInConnected ? 'ok' : ''}`} style={{ width: 6, height: 6 }} />
              {isLineInConnected ? 'Line-In Bağlı' : 'Sanal Klavye'}
            </span>
            {isCalibrating && (
              <span className="chip danger mono" style={{ fontSize: 11 }}>
                En Sol Tuşa (Fa) Basılı Tut ({calibrationProgress}/10)
              </span>
            )}
            {isLearningBeep && (
              <span className="chip accent mono" style={{ fontSize: 11 }}>
                🔔 Şimdi SA-11’de VOL − veya VOL + tuşuna 1 kez bas!
              </span>
            )}
            {isCalibratingVolMax && (
              <span className="chip accent mono" style={{ fontSize: 11 }}>
                🔊 SA-11 sesi MAX iken herhangi bir tuşa bas!
              </span>
            )}
            {isLineInConnected &&
              physicalVolEstimate &&
              !isCalibrating &&
              !isLearningBeep &&
              !isCalibratingVolMax && (
                <span
                  className={`chip mono ${
                    physicalVolEstimate.status === 'clipping'
                      ? 'danger'
                      : physicalVolEstimate.status === 'low'
                        ? ''
                        : 'ok'
                  }`}
                  style={{
                    fontSize: 11,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    ...(physicalVolEstimate.status === 'low'
                      ? { background: 'rgba(217,119,6,0.14)', color: 'var(--warn)' }
                      : {}),
                  }}
                  title={`Algılanan Casio SA-11 fiziksel ses seviyesi: ${physicalVolEstimate.level}/5 (${physicalVolEstimate.peakDb} dBFS)`}
                >
                  <Volume2 size={12} />
                  <span>VOL {physicalVolEstimate.level}/5</span>
                  <span style={{ display: 'inline-flex', gap: 2, alignItems: 'flex-end', height: 10 }}>
                    {[1, 2, 3, 4, 5].map((bar) => (
                      <span
                        key={bar}
                        style={{
                          width: 3,
                          height: 3 + bar * 1.4,
                          borderRadius: 1,
                          background:
                            bar <= physicalVolEstimate.level ? 'currentColor' : 'rgba(100,116,139,0.28)',
                        }}
                      />
                    ))}
                  </span>
                  {physicalVolEstimate.status === 'clipping' && <span>(Clipping!)</span>}
                  {physicalVolEstimate.status === 'low' && <span>(Kısık)</span>}
                </span>
              )}
            {volEventLabel && (
              <span
                className={`chip ${volFlashDir === 'down' ? '' : volFlashDir === 'up' ? 'ok' : 'accent'}`}
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  ...(volFlashDir === 'down'
                    ? { background: 'rgba(217,119,6,0.16)', color: 'var(--warn)' }
                    : {}),
                }}
              >
                {volEventLabel}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              aria-pressed={showKeyLabels}
              className={`btn btn-sm ${showKeyLabels ? 'btn-primary' : ''}`}
              onClick={onToggleKeyLabels}
              title="Tuşların üstündeki Do-Re-Mi etiketlerini aç/kapa"
            >
              <Tag size={13} aria-hidden="true" /> Nota Adları
            </button>
            <button
              type="button"
              aria-expanded={showShortcuts}
              className={`btn btn-sm ${showShortcuts ? 'btn-primary' : ''}`}
              onClick={() => setShowShortcuts((v) => !v)}
              title="Bilgisayar klavyesi tuş haritasını göster/gizle"
            >
              <Keyboard size={13} aria-hidden="true" /> PC Tuşları
            </button>
            <button
              type="button"
              aria-pressed={isPinned}
              className={`btn btn-sm ${isPinned ? 'btn-primary' : ''}`}
              onClick={handleTogglePin}
              title={isPinned ? 'Klavyeyi üstten çöz' : 'Klavyeyi üstte sabit tut'}
            >
              {isPinned ? <Pin size={13} aria-hidden="true" /> : <PinOff size={13} aria-hidden="true" />}
              {isPinned ? 'Sabit' : 'Sabitle'}
            </button>
            <button
              type="button"
              aria-expanded={!isHidden}
              className="btn btn-sm"
              onClick={() => setIsHidden((h) => !h)}
              title={isHidden ? '3D klavyeyi göster' : '3D klavyeyi gizle'}
            >
              {isHidden ? (
                <>
                  <ChevronDown size={13} aria-hidden="true" /> Göster
                </>
              ) : (
                <>
                  <ChevronUp size={13} aria-hidden="true" /> Gizle
                </>
              )}
            </button>
            <button
              type="button"
              aria-expanded={showStageSettings}
              className={`btn btn-sm ${showStageSettings ? 'btn-primary' : ''}`}
              onClick={() => setShowStageSettings((v) => !v)}
              title="Kamera açıları, oktav ve kalibrasyon ayarları"
            >
              <SlidersHorizontal size={13} aria-hidden="true" /> Ayarlar
            </button>
          </div>
        </div>

        {/* PC Keyboard Shortcut Map Popover Bar */}
        {showShortcuts && (
          <div
            style={{
              padding: '10px 16px',
              borderBottom: '1px solid var(--border)',
              background: 'var(--panel)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              <span style={{ fontSize: 12.2, fontWeight: 700, color: 'var(--text-h)' }}>
                ⌨️ Bilgisayar Klavyesi Tuş Haritası (Tıklayarak veya klavyenden basarak çalabilirsin)
              </span>
              <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                Beyaz tuşlar alt sırada · Siyah tuşlar üst sırada (W, E, T, Y, U, O)
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {SA11_KEYS.filter((k) => Boolean(k.pcKey)).map((k) => (
                <button
                  key={k.midi}
                  type="button"
                  className="btn btn-sm"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onVirtualKeyPress(k);
                  }}
                  onPointerUp={() => onVirtualKeyRelease(k)}
                  onPointerCancel={() => onVirtualKeyRelease(k)}
                  onPointerLeave={() => onVirtualKeyRelease(k)}
                  style={{
                    padding: '3px 7px',
                    fontSize: 11,
                    gap: 4,
                    touchAction: 'none',
                    background: k.isBlack ? '#1f2937' : '#ffffff',
                    color: k.isBlack ? '#f8fafc' : '#0f172a',
                    borderColor: k.midi === 60 ? 'var(--accent)' : 'var(--border)',
                  }}
                  title={`${k.solfege} (${k.note}) — PC Tuşu: ${k.pcKey?.toUpperCase()}`}
                >
                  <span
                    className="mono"
                    style={{
                      fontWeight: 800,
                      padding: '0 4px',
                      borderRadius: 4,
                      background: k.isBlack ? 'rgba(255,255,255,0.16)' : 'var(--accent-soft)',
                      color: k.isBlack ? '#fff' : 'var(--accent)',
                    }}
                  >
                    {k.pcKey?.toUpperCase()}
                  </span>
                  <span>{k.solfege}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Clean Collapsible Secondary Hardware & Camera Bar */}
        {showStageSettings && (
          <div
            style={{
              padding: '8px 16px',
              borderBottom: '1px solid var(--border)',
              background: 'var(--side)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                className="btn btn-sm"
                onClick={() => {
                  setIsHidden(false);
                  setStageHeight((h) => (h < 300 ? 350 : 215));
                }}
              >
                {stageHeight < 300 ? (
                  <>
                    <Maximize2 size={12} /> Büyüt
                  </>
                ) : (
                  <>
                    <Minimize2 size={12} /> Küçült
                  </>
                )}
              </button>
              <select
                className="select mono"
                aria-label="Klavye oktav kaydırma"
                style={{ width: 'auto', padding: '4px 8px', fontSize: 11.5 }}
                value={octaveShift}
                onChange={(e) => onOctaveShiftChange(Number(e.target.value))}
              >
                <option value={-1}>Oktav: -1 (F2–C5)</option>
                <option value={0}>Oktav: Normal (F3–C6)</option>
                <option value={1}>Oktav: +1 (F4–C7)</option>
              </select>
              {onTogglePolyphonicMode && (
                <button
                  type="button"
                  className={`btn btn-sm ${polyphonicMode ? 'btn-primary' : ''}`}
                  onClick={onTogglePolyphonicMode}
                  title="Aynı anda 3–4 tuş (akor) algılama modunu aç/kapa"
                >
                  {polyphonicMode ? '🎹 Akor Modu: Açık' : '🎹 Akor Modu'}
                </button>
              )}
              {isLineInConnected && (
                <button
                  type="button"
                  className={`btn btn-sm ${isCalibrating ? 'btn-danger' : ''}`}
                  onClick={onStartCalibration}
                  title="En sol beyaz tuşa (Fa) 1 sn basılı tutup kalibre edin"
                >
                  <Crosshair size={13} />{' '}
                  {isCalibrating ? `Kalibre (${calibrationProgress}/10)` : 'Otomatik Kalibre'}
                </button>
              )}
              {isLineInConnected && onToggleAutoGain && (
                <button
                  type="button"
                  className={`btn btn-sm ${autoGainEnabled ? 'btn-ok' : ''}`}
                  onClick={onToggleAutoGain}
                  title="Klavyeden sesi kıstığında bile nota algılamasını ve monitör sesini koruyan Akıllı Kazanç (AGC)"
                >
                  ⚡ Akıllı Kazanç: {autoGainEnabled ? 'Açık' : 'Kapalı'}
                </button>
              )}
              {isLineInConnected && onStartLearnBeep && (
                <button
                  type="button"
                  className={`btn btn-sm ${isLearningBeep ? 'btn-danger' : learnedBeepHz ? 'btn-primary' : ''}`}
                  onClick={() => {
                    if (learnedBeepHz && !isLearningBeep && onClearLearnedBeep) {
                      onClearLearnedBeep();
                    } else {
                      onStartLearnBeep();
                    }
                  }}
                  title={
                    learnedBeepHz
                      ? `Kayıtlı ses tuşu bipi: ${learnedBeepHz} Hz (sıfırlamak için tıklayın)`
                      : 'Casio SA-11’de VOL −/+ tuşuna basınca çıkan bip sesini cihaza tanıtın'
                  }
                >
                  <Bell size={12} />{' '}
                  {isLearningBeep
                    ? 'Bip Bekleniyor...'
                    : learnedBeepHz
                      ? `Bip: ${learnedBeepHz} Hz ✕`
                      : 'Bip Tanıt'}
                </button>
              )}
              {isLineInConnected && onStartCalibrateVolMax && (
                <button
                  type="button"
                  className={`btn btn-sm ${isCalibratingVolMax ? 'btn-danger' : ''}`}
                  onClick={onStartCalibrateVolMax}
                  title="Casio SA-11 sesi en yüksekteyken (5/5) tek tuşa basıp referansı kilitleyin"
                >
                  <Volume2 size={12} /> {isCalibratingVolMax ? 'Max Tuş Bekleniyor...' : 'Max Ses (5/5)'}
                </button>
              )}
              {tuningCents !== 0 && (
                <button
                  className="btn btn-sm"
                  onClick={() => (onResetTuning ? onResetTuning() : onOctaveShiftChange(octaveShift))}
                >
                  Akort: {tuningCents > 0 ? `+${tuningCents}` : tuningCents}c ✕
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11.5, color: 'var(--muted)', marginRight: 2 }}>Kamera:</span>
              <button
                className={`btn btn-sm ${camPreset === 'iso' ? 'btn-primary' : ''}`}
                onClick={() => applyCameraPreset('iso')}
              >
                <Eye size={12} /> Perspektif
              </button>
              <button
                className={`btn btn-sm ${camPreset === 'front' ? 'btn-primary' : ''}`}
                onClick={() => applyCameraPreset('front')}
              >
                Ön
              </button>
              <button
                className={`btn btn-sm ${camPreset === 'top' ? 'btn-primary' : ''}`}
                onClick={() => applyCameraPreset('top')}
              >
                Üstten
              </button>
              <button
                className={`btn btn-sm ${camPreset === 'back' ? 'btn-primary' : ''}`}
                onClick={() => applyCameraPreset('back')}
              >
                Arka
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => applyCameraPreset('iso')}
                title="Kamerayı Sıfırla"
                aria-label="Kamerayı Sıfırla"
              >
                <RotateCcw size={12} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div
          className="stage-canvas-wrap"
          ref={containerRef}
          style={{
            height: isHidden ? 0 : stageHeight,
            overflow: 'hidden',
            transition: isResizing ? 'none' : 'height 0.18s ease',
          }}
        >
          <div className="stage-overlay-note">
            <div>
              <div
                style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase' }}
              >
                Algılanan Nota
              </div>
              <div className="detected-note-big">{detectedNoteLabel ?? '—'}</div>
            </div>
            <LivePitchReadout />
          </div>

          {webglContextLost && (
            <div className="stage-context-lost" role="alert">
              <span>3D grafik bağlamı geçici olarak duraklatıldı — otomatik geri yükleniyor…</span>
            </div>
          )}

          <div className="stage-legend-pill">
            <Volume2 size={13} />
            <span>
              Basılı Tuş: <strong className="text-danger">Kırmızı</strong>
            </span>
            {(targetMidiNote !== null || (targetMidiNotes && targetMidiNotes.length > 0)) && (
              <span>
                • Hedef Tuş: <strong className="text-accent">Mavi</strong>
              </span>
            )}
            <span>• Döndürmek için sürükleyin</span>
          </div>
        </div>

        {/* Bottom Drag-to-Resize Handle */}
        {!isHidden && (
          <div
            onPointerDown={handleResizeStart}
            onDoubleClick={() => setStageHeight(230)}
            title="3D klavyeyi büyütmek veya küçültmek için aşağı/yukarı sürükleyin (çift tıkla sıfırla)"
            className={`stage-resize-handle ${isResizing ? 'is-resizing' : ''}`}
          >
            <div className="stage-resize-grip" />
          </div>
        )}
      </div>
    );
  }
);
