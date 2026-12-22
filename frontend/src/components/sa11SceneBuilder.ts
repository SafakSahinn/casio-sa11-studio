import * as THREE from 'three';
import { SA11_KEYS, SA11_TONES, SA11Key } from '../data/sa11Data';

export type CameraPreset = 'front' | 'top' | 'iso' | 'back';

export interface KeyMeshEntry {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  isBlack: boolean;
}

export interface VolButtonsEntry {
  downMesh: THREE.Mesh;
  downMat: THREE.MeshStandardMaterial;
  upMesh: THREE.Mesh;
  upMat: THREE.MeshStandardMaterial;
}

export interface BuiltSA11Scene {
  keyboardGroup: THREE.Group;
  panelMat: THREE.MeshStandardMaterial;
  keyMap: Map<number, KeyMeshEntry>;
  labelMeshes: Array<{ mesh: THREE.Mesh; key: SA11Key }>;
  volButtons: VolButtonsEntry | null;
  clickableMeshes: THREE.Mesh[];
  clickableToneBtns: THREE.Mesh[];
}

export const CAMERA_PRESET_COORDS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: { pos: [0.0, 2.75, 3.05], target: [0, 0.05, 0.15] },
  front: { pos: [0.0, 1.55, 3.6], target: [0, 0.05, 0.2] },
  top: { pos: [0.0, 3.85, 1.15], target: [0, 0, 0.12] },
  back: { pos: [-0.6, 1.35, -3.1], target: [0, 0.1, -0.4] },
};

export function createTopPanelTexture(selectedToneCode: string): THREE.CanvasTexture {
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

export function createKeyLabelTexture(note: string, solfege: string, isBlack = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (isBlack) {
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
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(8, 16, 112, 128);

    ctx.fillStyle = '#191919';
    ctx.font = '800 44px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(solfege.replace(/\d/, ''), 64, 72);

    ctx.fillStyle = '#3d5afe';
    ctx.font = '700 32px JetBrains Mono, monospace';
    ctx.fillText(note, 64, 120);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildSA11KeyboardScene(
  scene: THREE.Scene,
  selectedToneCode: string,
  showKeyLabels: boolean
): BuiltSA11Scene {
  // Bright studio lighting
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

  // Casio SA-11 Chassis (Authentic 470 x 165 x 50 mm -> 4.70 x 1.65 x 0.50)
  const keyboardGroup = new THREE.Group();
  scene.add(keyboardGroup);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#23262d',
    roughness: 0.58,
    metalness: 0.12,
  });

  const mainChassis = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.36, 1.65), bodyMat);
  mainChassis.position.set(0, -0.07, 0);
  mainChassis.castShadow = true;
  mainChassis.receiveShadow = true;
  keyboardGroup.add(mainChassis);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(4.66, 0.15, 0.84), bodyMat);
  upperDeck.position.set(0, 0.16, -0.39);
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  keyboardGroup.add(upperDeck);

  const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.15, 0.8), bodyMat);
  leftBlock.position.set(-1.86, 0.16, 0.41);
  leftBlock.castShadow = true;
  leftBlock.receiveShadow = true;
  keyboardGroup.add(leftBlock);

  const rightCheek = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.8), bodyMat);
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
  const panelPlate = new THREE.Mesh(new THREE.PlaneGeometry(4.56, 0.8), panelMat);
  panelPlate.rotation.x = -Math.PI / 2;
  panelPlate.position.set(0, 0.238, -0.39);
  keyboardGroup.add(panelPlate);

  // Authentic Horizontal Slotted Speaker Grille on LEFT side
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

  // Vertical Rectangular Buttons (VOLUME, DEMO, TEMPO, SELECT, STOP, TONE 0-9)
  const btnGrayMat = new THREE.MeshStandardMaterial({ color: '#3b404c', roughness: 0.42 });
  const btnVolDownMat = new THREE.MeshStandardMaterial({ color: '#3b404c', roughness: 0.42 });
  const btnVolUpMat = new THREE.MeshStandardMaterial({ color: '#3b404c', roughness: 0.42 });
  const btnBlueMat = new THREE.MeshStandardMaterial({ color: '#3d5afe', roughness: 0.38 });
  const btnRedMat = new THREE.MeshStandardMaterial({ color: '#eb5757', roughness: 0.38 });

  const buttonSpecs: Array<{ x: number; mat: THREE.Material; toneDigit?: number; volRole?: 'down' | 'up' }> =
    [
      { x: -0.56, mat: btnVolDownMat, volRole: 'down' },
      { x: -0.45, mat: btnVolUpMat, volRole: 'up' },
      { x: -0.26, mat: btnRedMat },
      { x: -0.04, mat: btnGrayMat },
      { x: 0.07, mat: btnGrayMat },
      { x: 0.22, mat: btnBlueMat },
      { x: 0.35, mat: btnGrayMat },
    ];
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

  const volButtons: VolButtonsEntry | null =
    volDownMesh && volUpMesh
      ? {
          downMesh: volDownMesh,
          downMat: btnVolDownMat,
          upMesh: volUpMesh,
          upMat: btnVolUpMat,
        }
      : null;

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

  // 32 Mini Keys (19 White + 13 Black, F3 to C6)
  const whiteCount = 19;
  const keybedWidth = 3.44;
  const keybedStartX = -1.32;
  const whiteStep = keybedWidth / whiteCount;
  const whiteW = whiteStep * 0.9;
  const whiteH = 0.13;
  const whiteD = 0.76;

  const blackW = whiteStep * 0.56;
  const blackH = 0.11;
  const blackD = 0.47;

  const keyMap = new Map<number, KeyMeshEntry>();
  const clickableMeshes: THREE.Mesh[] = [];
  const labelMeshes: Array<{ mesh: THREE.Mesh; key: SA11Key }> = [];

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

      const lblTex = createKeyLabelTexture(k.note, k.solfege, false);
      const lblMat = new THREE.MeshBasicMaterial({ map: lblTex, transparent: true });
      const lblMesh = new THREE.Mesh(new THREE.PlaneGeometry(whiteW * 0.84, 0.19), lblMat);
      lblMesh.rotation.x = -Math.PI / 2;
      lblMesh.position.set(0, whiteH / 2 + 0.002, whiteD - 0.125);
      lblMesh.visible = showKeyLabels;
      pivot.add(lblMesh);
      labelMeshes.push({ mesh: lblMesh, key: k });

      keyboardGroup.add(pivot);
      keyMap.set(k.midi, { pivot, mesh, material: mat, isBlack: false });
      clickableMeshes.push(mesh);
    } else {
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

      const bLblTex = createKeyLabelTexture(k.note, k.solfege, true);
      const bLblMat = new THREE.MeshBasicMaterial({ map: bLblTex, transparent: true });
      const bLblMesh = new THREE.Mesh(new THREE.PlaneGeometry(blackW * 0.92, 0.145), bLblMat);
      bLblMesh.rotation.x = -Math.PI / 2;
      bLblMesh.position.set(0, blackH / 2 + 0.003, blackD - 0.095);
      bLblMesh.visible = showKeyLabels;
      pivot.add(bLblMesh);
      labelMeshes.push({ mesh: bLblMesh, key: k });

      keyboardGroup.add(pivot);
      keyMap.set(k.midi, { pivot, mesh, material: mat, isBlack: true });
      clickableMeshes.push(mesh);
    }
  }

  return {
    keyboardGroup,
    panelMat,
    keyMap,
    labelMeshes,
    volButtons,
    clickableMeshes,
    clickableToneBtns,
  };
}

export function disposeSceneResources(scene: THREE.Scene): void {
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
}
