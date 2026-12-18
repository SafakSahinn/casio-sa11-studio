import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SA11_KEYS, SA11_TONES, SA11Key } from '../data/sa11Data';
import type { VolumeEstimate } from '../audio/audioEngine';
import { Bell, ChevronDown, ChevronUp, Crosshair, Eye, Keyboard, Maximize2, Minimize2, Pin, PinOff, RotateCcw, SlidersHorizontal, Tag, Volume2 } from 'lucide-react';
import { LivePitchReadout } from './LiveTelemetryWidgets';

interface CasioSA11_3DProps {
  activeMidiNotes: number[];       // Notes currently pressed (real keyboard audio OR virtual click) -> RED!
  targetMidiNote?: number | null;  // Single target note for education mode -> BLUE highlight
  targetMidiNotes?: number[];      // Multi-note chord targets -> BLUE highlight on all chord keys
  selectedToneCode: string;        // "00".."99"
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

type CameraPreset = 'front' | 'top' | 'iso' | 'back';

function createTopPanelTexture(selectedToneCode: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  // Matte dark charcoal panel background
  ctx.fillStyle = '#1f2228';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal accent line
  ctx.fillStyle = '#3d5afe';
  ctx.fillRect(360, 26, 1200, 4);

  // CASIO SA-11 Branding (left of tone table)
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 44px Inter, Arial, sans-serif';
  ctx.fillText('CASIO', 360, 92);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 28px Inter, Arial, sans-serif';
  ctx.fillText('SA-11', 515, 90);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 18px JetBrains Mono, monospace';
  ctx.fillText('100 SOUND', 360, 128);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 26px Inter, Arial, sans-serif';
  ctx.fillText('TONE BANK', 360, 158);

  // Active tone readout badge on panel
  const tone = SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0];
  ctx.fillStyle = '#111318';
  ctx.fillRect(360, 185, 220, 62);
  ctx.strokeStyle = '#3d5afe';
  ctx.lineWidth = 2;
  ctx.strokeRect(360, 185, 220, 62);
  ctx.fillStyle = '#60a5fa';
  ctx.font = '700 13px JetBrains Mono, monospace';
  ctx.fillText('ACTIVE TONE', 372, 206);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px JetBrains Mono, monospace';
  ctx.fillText(`${tone.code} ${tone.name.slice(0, 13)}`, 372, 234);

  // Printed 100-Tone Bank Chart (10 columns x 10 rows — just like the real SA-11!)
  const startX = 615;
  const colW = 96;
  const startY = 50;
  const rowH = 20;

  ctx.font = '600 10.5px JetBrains Mono, monospace';
  for (let col = 0; col < 10; col++) {
    const x = startX + col * colW;
    for (let row = 0; row < 10; row++) {
      const idx = col * 10 + row;
      const t = SA11_TONES[idx];
      if (!t) continue;
      const y = startY + row * rowH;
      const isSel = t.code === selectedToneCode;
      if (isSel) {
        ctx.fillStyle = '#eb5757';
        ctx.fillRect(x - 3, y - 12, colW - 4, 15);
        ctx.fillStyle = '#ffffff';
      } else {
        ctx.fillStyle = '#cbd5e1';
      }
      ctx.fillText(`${t.code} ${t.name.slice(0, 9)}`, x, y);
    }
  }

  // Labels cleanly ABOVE the 3D button row (buttons occupy canvasY 310..394)
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 12.5px Inter, sans-serif';
  ctx.fillText('VOLUME', 588, 282);
  ctx.fillText('DEMO', 694, 282);
  ctx.fillText('TEMPO', 782, 282);
  ctx.fillText('SELECT', 862, 282);
  ctx.fillText('STOP', 936, 282);
  ctx.fillText('TONE SELECT (0 - 9)', 1170, 276);
  ctx.fillStyle = '#60a5fa';
  ctx.font = '800 14.5px JetBrains Mono, monospace';
  for (let d = 0; d < 10; d++) {
    const btnCanvasX = Math.round(((0.62 + d * 0.145 + 2.28) / 4.56) * 1600);
    ctx.fillText(String(d), btnCanvasX - 4, 300);
  }

  // Subtle rhythm strip label cleanly BELOW the 3D buttons (below canvasY 394)
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11.5px JetBrains Mono, monospace';
  ctx.fillText('◄ SUPER ACCOMPANIMENT (SİYAH TUŞLAR)  •  19 AUTO-RHYTHM (BEYAZ TUŞLAR) ►', 430, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKeyLabelTexture(note: string, solfege: string, isBlack = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (isBlack) {
    // High-contrast dark pill for sharp/flat black keys
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.fillRect(6, 16, 116, 128);

    const shortSolfege = solfege.split('/')[0].replace(/\d/g, '');
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 34px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(shortSolfege, 64, 72);

    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 28px JetBrains Mono, monospace';
    ctx.fillText(note.replace('#', '♯'), 64, 120);
  } else {
    // Subtle pill backdrop
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(8, 16, 112, 128);

    // Solfege (Do, Re, Mi...)
    ctx.fillStyle = '#191919';
    ctx.font = '800 44px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(solfege.replace(/\d/, ''), 64, 72);

    // Note name (C4, D4...)
    ctx.fillStyle = '#3d5afe';
    ctx.font = '700 32px JetBrains Mono, monospace';
    ctx.fillText(note, 64, 120);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const CasioSA11_3D: React.FC<CasioSA11_3DProps> = React.memo(({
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
  const keyMeshesRef = useRef<Map<number, {
    pivot: THREE.Group;
    mesh: THREE.Mesh;
    material: THREE.MeshStandardMaterial;
    isBlack: boolean;
  }>>(new Map());
  const labelMeshesRef = useRef<Array<{ mesh: THREE.Mesh; key: SA11Key }>>([]);
  const panelMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const activeNotesRef = useRef<Set<number>>(new Set());
  const targetNotesRef = useRef<Set<number>>(new Set());
  const volFlashRef = useRef<'up' | 'down' | 'beep' | null>(null);
  const volButtonsRef = useRef<{
    downMesh: THREE.Mesh;
    downMat: THREE.MeshStandardMaterial;
    upMesh: THREE.Mesh;
    upMat: THREE.MeshStandardMaterial;
  } | null>(null);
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
  const [stageHeight, setStageHeight] = useState<number>(215);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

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
    if (preset === 'iso') {
      cam.position.set(0.0, 2.75, 3.05);
      ctrl.target.set(0, 0.05, 0.15);
    } else if (preset === 'front') {
      cam.position.set(0.0, 1.55, 3.6);
      ctrl.target.set(0, 0.05, 0.2);
    } else if (preset === 'top') {
      cam.position.set(0.0, 3.85, 1.15);
      ctrl.target.set(0, 0, 0.12);
    } else if (preset === 'back') {
      cam.position.set(-0.6, 1.35, -3.1);
      ctrl.target.set(0, 0.1, -0.4);
    }
    ctrl.update();
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 900;
    const height = el.clientHeight || 330;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f5f7fb');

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

    // Bright studio lighting (matches airy FilterDesign aesthetic)
    const ambient = new THREE.AmbientLight('#ffffff', 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.25);
    keyLight.position.set(3.5, 6.0, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 3;
    keyLight.shadow.camera.bottom = -3;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dce7ff', 0.6);
    fillLight.position.set(-4.0, 3.0, -2.5);
    scene.add(fillLight);

    // Subtle studio floor shadow receiver
    const floorGeo = new THREE.PlaneGeometry(18, 12);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.11 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.255;
    floor.receiveShadow = true;
    scene.add(floor);

    // =====================================================================
    // Casio SA-11 Chassis (Authentic 470 x 165 x 50 mm -> 4.70 x 1.65 x 0.50)
    // =====================================================================
    const keyboardGroup = new THREE.Group();
    scene.add(keyboardGroup);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#23262d',
      roughness: 0.58,
      metalness: 0.12,
    });

    // Main lower chassis
    const mainChassis = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.36, 1.65), bodyMat);
    mainChassis.position.set(0, -0.07, 0);
    mainChassis.castShadow = true;
    mainChassis.receiveShadow = true;
    keyboardGroup.add(mainChassis);

    // Upper control deck (rear half)
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(4.66, 0.15, 0.84), bodyMat);
    upperDeck.position.set(0, 0.16, -0.39);
    upperDeck.castShadow = true;
    upperDeck.receiveShadow = true;
    keyboardGroup.add(upperDeck);

    // Left speaker housing (extends full depth on left side of SA-11)
    const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.15, 0.80), bodyMat);
    leftBlock.position.set(-1.86, 0.16, 0.41);
    leftBlock.castShadow = true;
    leftBlock.receiveShadow = true;
    keyboardGroup.add(leftBlock);

    // Right end cheek
    const rightCheek = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.80), bodyMat);
    rightCheek.position.set(2.24, 0.16, 0.41);
    rightCheek.castShadow = true;
    keyboardGroup.add(rightCheek);

    // Top printed panel plate
    const panelTex = createTopPanelTexture(selectedToneCode);
    const panelMat = new THREE.MeshStandardMaterial({
      map: panelTex,
      roughness: 0.48,
      metalness: 0.05,
    });
    panelMatRef.current = panelMat;
    const panelPlate = new THREE.Mesh(new THREE.PlaneGeometry(4.56, 0.80), panelMat);
    panelPlate.rotation.x = -Math.PI / 2;
    panelPlate.position.set(0, 0.238, -0.39);
    keyboardGroup.add(panelPlate);

    // Authentic Horizontal Slotted Speaker Grille on LEFT side (Casio SA-11)
    const slotMat = new THREE.MeshStandardMaterial({ color: '#0f1115', roughness: 0.9 });
    for (let s = 0; s < 14; s++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.015, 0.025), slotMat);
      slot.position.set(-1.86, 0.242, 0.08 + s * 0.052);
      keyboardGroup.add(slot);
    }

    // Power Slide Switch (top-left)
    const powerTrack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.07), slotMat);
    powerTrack.position.set(-1.18, 0.244, -0.16);
    keyboardGroup.add(powerTrack);
    const powerKnob = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.045, 0.065),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4 })
    );
    powerKnob.position.set(-1.14, 0.258, -0.16);
    keyboardGroup.add(powerKnob);

    // Authentic Vertical Rectangular Buttons (VOLUME, DEMO, TEMPO, SELECT, STOP, TONE 0-9)
    const btnGrayMat = new THREE.MeshStandardMaterial({ color: '#3b404c', roughness: 0.42 });
    const btnVolDownMat = new THREE.MeshStandardMaterial({ color: '#3b404c', roughness: 0.42 });
    const btnVolUpMat = new THREE.MeshStandardMaterial({ color: '#3b404c', roughness: 0.42 });
    const btnBlueMat = new THREE.MeshStandardMaterial({ color: '#3d5afe', roughness: 0.38 });
    const btnRedMat = new THREE.MeshStandardMaterial({ color: '#eb5757', roughness: 0.38 });

    const buttonSpecs: Array<{ x: number; mat: THREE.Material; toneDigit?: number; volRole?: 'down' | 'up' }> = [
      { x: -0.56, mat: btnVolDownMat, volRole: 'down' }, // VOL -
      { x: -0.45, mat: btnVolUpMat, volRole: 'up' },     // VOL +
      { x: -0.26, mat: btnRedMat },  // DEMO
      { x: -0.04, mat: btnGrayMat }, // TEMPO -
      { x: 0.07, mat: btnGrayMat },  // TEMPO +
      { x: 0.22, mat: btnBlueMat },  // SELECT
      { x: 0.35, mat: btnGrayMat },  // STOP
    ];
    // 10 Clickable Tone select buttons (0..9)
    const clickableToneBtns: THREE.Mesh[] = [];
    for (let d = 0; d < 10; d++) {
      buttonSpecs.push({ x: 0.62 + d * 0.145, mat: btnGrayMat.clone(), toneDigit: d });
    }
    let volDownMesh: THREE.Mesh | null = null;
    let volUpMesh: THREE.Mesh | null = null;
    for (const b of buttonSpecs) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.042, 0.16), b.mat);
      btn.position.set(b.x, 0.252, -0.12);
      btn.castShadow = true;
      if (b.toneDigit !== undefined) {
        btn.userData = { toneDigit: b.toneDigit, baseY: 0.252 };
        clickableToneBtns.push(btn);
      }
      if (b.volRole === 'down') volDownMesh = btn;
      if (b.volRole === 'up') volUpMesh = btn;
      keyboardGroup.add(btn);
    }
    if (volDownMesh && volUpMesh) {
      volButtonsRef.current = {
        downMesh: volDownMesh,
        downMat: btnVolDownMat,
        upMesh: volUpMesh,
        upMat: btnVolUpMat,
      };
    }

    // Back Panel: OUTPUT Jack (3.5mm TRS) + DC 7.5V Jack
    const metalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
    const outputJackRing = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20), metalMat);
    outputJackRing.rotation.x = Math.PI / 2;
    outputJackRing.position.set(-0.35, 0.0, -0.84);
    keyboardGroup.add(outputJackRing);

    const outputJackHole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.055, 16), slotMat);
    outputJackHole.rotation.x = Math.PI / 2;
    outputJackHole.position.set(-0.35, 0.0, -0.845);
    keyboardGroup.add(outputJackHole);

    // Blue Line-In Cable Plug indicator sticking out of OUTPUT jack
    const plugSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: '#3d5afe', roughness: 0.35, metalness: 0.2 })
    );
    plugSleeve.rotation.x = Math.PI / 2;
    plugSleeve.position.set(-0.35, 0.0, -0.97);
    keyboardGroup.add(plugSleeve);

    const dcJack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), slotMat);
    dcJack.rotation.x = Math.PI / 2;
    dcJack.position.set(-0.12, 0.0, -0.84);
    keyboardGroup.add(dcJack);

    // =====================================================================
    // 32 Mini Keys (19 White + 13 Black, F3 to C6)
    // =====================================================================
    const whiteCount = 19;
    const keybedWidth = 3.44;
    const keybedStartX = -1.32;
    const whiteStep = keybedWidth / whiteCount;
    const whiteW = whiteStep * 0.90;
    const whiteH = 0.13;
    const whiteD = 0.76;

    const blackW = whiteStep * 0.56;
    const blackH = 0.11;
    const blackD = 0.47;

    const keyMap = new Map<number, {
      pivot: THREE.Group;
      mesh: THREE.Mesh;
      material: THREE.MeshStandardMaterial;
      isBlack: boolean;
    }>();

    const clickableMeshes: THREE.Mesh[] = [];
    const createdLabels: Array<{ mesh: THREE.Mesh; key: SA11Key }> = [];

    for (const k of SA11_KEYS) {
      const pivot = new THREE.Group();
      if (!k.isBlack) {
        const x = keybedStartX + (k.whiteIndex + 0.5) * whiteStep;
        pivot.position.set(x, 0.145, 0.03);
        const mat = new THREE.MeshStandardMaterial({
          color: '#fdfdfd',
          roughness: 0.28,
          metalness: 0.04,
          emissive: new THREE.Color('#000000'),
          emissiveIntensity: 0,
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(whiteW, whiteH, whiteD), mat);
        mesh.position.set(0, 0, whiteD / 2);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { midi: k.midi };
        pivot.add(mesh);

        // Optional Note & Solfege label decal on front top of white key
        const lblTex = createKeyLabelTexture(k.note, k.solfege, false);
        const lblMat = new THREE.MeshBasicMaterial({ map: lblTex, transparent: true });
        const lblMesh = new THREE.Mesh(new THREE.PlaneGeometry(whiteW * 0.84, 0.19), lblMat);
        lblMesh.rotation.x = -Math.PI / 2;
        lblMesh.position.set(0, whiteH / 2 + 0.002, whiteD - 0.125);
        lblMesh.visible = showKeyLabels;
        pivot.add(lblMesh);
        createdLabels.push({ mesh: lblMesh, key: k });

        keyboardGroup.add(pivot);
        keyMap.set(k.midi, { pivot, mesh, material: mat, isBlack: false });
        clickableMeshes.push(mesh);
      } else {
        // Black key sits between whiteIndex and whiteIndex + 1
        const x = keybedStartX + (k.whiteIndex + 1) * whiteStep;
        pivot.position.set(x, 0.215, 0.03);
        const mat = new THREE.MeshStandardMaterial({
          color: '#18191d',
          roughness: 0.34,
          metalness: 0.1,
          emissive: new THREE.Color('#000000'),
          emissiveIntensity: 0,
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(blackW, blackH, blackD), mat);
        mesh.position.set(0, 0, blackD / 2);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { midi: k.midi };
        pivot.add(mesh);

        // Optional Sharp/Flat label decal on front top of black key
        const bLblTex = createKeyLabelTexture(k.note, k.solfege, true);
        const bLblMat = new THREE.MeshBasicMaterial({ map: bLblTex, transparent: true });
        const bLblMesh = new THREE.Mesh(new THREE.PlaneGeometry(blackW * 0.92, 0.145), bLblMat);
        bLblMesh.rotation.x = -Math.PI / 2;
        bLblMesh.position.set(0, blackH / 2 + 0.003, blackD - 0.095);
        bLblMesh.visible = showKeyLabels;
        pivot.add(bLblMesh);
        createdLabels.push({ mesh: bLblMesh, key: k });

        keyboardGroup.add(pivot);
        keyMap.set(k.midi, { pivot, mesh, material: mat, isBlack: true });
        clickableMeshes.push(mesh);
      }
    }

    keyMeshesRef.current = keyMap;
    labelMeshesRef.current = createdLabels;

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
    const animate = () => {
      if (disposed || isHiddenRef.current) {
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
      onPointerUp();
      for (const timerId of toneBtnTimers.values()) {
        window.clearTimeout(timerId);
      }
      toneBtnTimers.clear();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', onPointerUp);

      // Dispose every geometry, material, and CanvasTexture to prevent WebGL GPU leaks on unmount
      const disposedGeo = new Set<THREE.BufferGeometry>();
      const disposedMat = new Set<THREE.Material>();
      const disposedTex = new Set<THREE.Texture>();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry && !disposedGeo.has(mesh.geometry)) {
            disposedGeo.add(mesh.geometry);
            mesh.geometry.dispose();
          }
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (!m || disposedMat.has(m)) continue;
            disposedMat.add(m);
            const std = m as THREE.MeshStandardMaterial;
            if (std.map && !disposedTex.has(std.map)) {
              disposedTex.add(std.map);
              std.map.dispose();
            }
            m.dispose();
          }
        }
      });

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
          <span style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)', letterSpacing: '-0.2px' }}>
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
          {isLineInConnected && physicalVolEstimate && !isCalibrating && !isLearningBeep && !isCalibratingVolMax && (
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
                      background: bar <= physicalVolEstimate.level ? 'currentColor' : 'rgba(100,116,139,0.28)',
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
                ...(volFlashDir === 'down' ? { background: 'rgba(217,119,6,0.16)', color: 'var(--warn)' } : {}),
              }}
            >
              {volEventLabel}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${showKeyLabels ? 'btn-primary' : ''}`}
            onClick={onToggleKeyLabels}
            title="Tuşların üstündeki Do-Re-Mi etiketlerini aç/kapa"
          >
            <Tag size={13} /> Nota Adları
          </button>
          <button
            className={`btn btn-sm ${showShortcuts ? 'btn-primary' : ''}`}
            onClick={() => setShowShortcuts((v) => !v)}
            title="Bilgisayar klavyesi tuş haritasını göster/gizle"
          >
            <Keyboard size={13} /> PC Tuşları
          </button>
          <button
            className={`btn btn-sm ${isPinned ? 'btn-primary' : ''}`}
            onClick={handleTogglePin}
            title={isPinned ? 'Klavyeyi üstten çöz' : 'Klavyeyi üstte sabit tut'}
          >
            {isPinned ? <Pin size={13} /> : <PinOff size={13} />}
            {isPinned ? 'Sabit' : 'Sabitle'}
          </button>
          <button
            className="btn btn-sm"
            onClick={() => setIsHidden((h) => !h)}
            title={isHidden ? '3D klavyeyi göster' : '3D klavyeyi gizle'}
          >
            {isHidden ? <><ChevronDown size={13} /> Göster</> : <><ChevronUp size={13} /> Gizle</>}
          </button>
          <button
            className={`btn btn-sm ${showStageSettings ? 'btn-primary' : ''}`}
            onClick={() => setShowStageSettings((v) => !v)}
            title="Kamera açıları, oktav ve kalibrasyon ayarları"
          >
            <SlidersHorizontal size={13} /> Ayarlar
          </button>
        </div>
      </div>

      {/* PC Keyboard Shortcut Map Popover Bar */}
      {showShortcuts && (
        <div
          style={{
            padding: '10px 16px',
            borderBottom: '1px solid var(--border)',
            background: '#f8faff',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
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
                  color: k.isBlack ? '#f8fafc' : 'var(--text-h)',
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
              {stageHeight < 300 ? <><Maximize2 size={12} /> Büyüt</> : <><Minimize2 size={12} /> Küçült</>}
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
                <Crosshair size={13} /> {isCalibrating ? `Kalibre (${calibrationProgress}/10)` : 'Otomatik Kalibre'}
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
            <button className={`btn btn-sm ${camPreset === 'iso' ? 'btn-primary' : ''}`} onClick={() => applyCameraPreset('iso')}>
              <Eye size={12} /> Perspektif
            </button>
            <button className={`btn btn-sm ${camPreset === 'front' ? 'btn-primary' : ''}`} onClick={() => applyCameraPreset('front')}>
              Ön
            </button>
            <button className={`btn btn-sm ${camPreset === 'top' ? 'btn-primary' : ''}`} onClick={() => applyCameraPreset('top')}>
              Üstten
            </button>
            <button className={`btn btn-sm ${camPreset === 'back' ? 'btn-primary' : ''}`} onClick={() => applyCameraPreset('back')}>
              Arka
            </button>
            <button className="btn btn-sm" onClick={() => applyCameraPreset('iso')} title="Kamerayı Sıfırla">
              <RotateCcw size={12} />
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
            <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase' }}>
              Algılanan Nota
            </div>
            <div className="detected-note-big">
              {detectedNoteLabel ?? '—'}
            </div>
          </div>
          <LivePitchReadout />
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 10,
            right: 14,
            background: 'rgba(255,255,255,0.88)',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '4px 9px',
            fontSize: 11.5,
            color: 'var(--muted)',
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            maxWidth: 'calc(100% - 28px)',
            gap: 8,
            pointerEvents: 'none',
          }}
        >
          <Volume2 size={13} />
          <span>Basılı Tuş: <strong style={{ color: 'var(--danger)' }}>Kırmızı</strong></span>
          {(targetMidiNote !== null || (targetMidiNotes && targetMidiNotes.length > 0)) && (
            <span>• Hedef Tuş: <strong style={{ color: 'var(--accent)' }}>Mavi</strong></span>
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
          style={{
            height: 11,
            cursor: 'ns-resize',
            background: isResizing ? 'var(--accent-soft)' : 'var(--side)',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none',
            touchAction: 'none',
          }}
        >
          <div
            style={{
              width: 44,
              height: 4,
              borderRadius: 99,
              background: isResizing ? 'var(--accent)' : 'rgba(55, 53, 47, 0.28)',
              transition: 'background 0.14s ease',
            }}
          />
        </div>
      )}
    </div>
  );
});
