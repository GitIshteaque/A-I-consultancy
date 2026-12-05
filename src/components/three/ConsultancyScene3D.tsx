import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Footprints,
  Gamepad2,
  Hand,
  Info,
  RotateCcw,
  Sparkles,
  Tag,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PILLARS_3D, type PageId, type Pillar3DInfo } from '../../data/consultancyData';

interface ConsultancyScene3DProps {
  variant?: 'hero' | 'lab';
  isDark: boolean;
  onSelectPillar: (pillar: Pillar3DInfo) => void;
  onNavigate?: (page: PageId) => void;
  onUnlockCoupon?: (code: string) => void;
  heightClass?: string;
}

type SceneMode = 'sim' | 'game';
type GamePhase = 'ready' | 'playing' | 'won' | 'gameover';

const ARENA_RADIUS = 9.0;
const STATION_RADIUS = 6.2;
const PROXIMITY_ENTER = 2.65;
const PROXIMITY_EXIT = 3.25;
const TARGET_ORBS = 5;
const GAME_DURATION = 45;

// Pre-allocated module-level math scratch objects (zero per-frame GC)
const _vA = new THREE.Vector3();
const _vCamTarget = new THREE.Vector3();
const _vLookTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _rayPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _rayHit = new THREE.Vector3();
const _ndc = new THREE.Vector2();
const _colorTmp = new THREE.Color();

// Compute 6 evenly spaced hexagonal studio endpoint coordinates
function getStationPositions(): THREE.Vector3[] {
  return PILLARS_3D.map((_, idx) => {
    const angle = -Math.PI / 2 + (idx / PILLARS_3D.length) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * STATION_RADIUS, 0, Math.sin(angle) * STATION_RADIUS);
  });
}

// High-resolution procedural studio plaza floor texture with 6 radial walkways (SRGB)
function createFloorTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = isDark ? '#0B1325' : '#EEF2F8';
  ctx.fillRect(0, 0, size, size);

  // Fine architectural tile grid
  ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.11)' : 'rgba(29, 78, 216, 0.09)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Concentric plaza promenade rings
  ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.24)' : 'rgba(29, 78, 216, 0.2)';
  ctx.lineWidth = 2.5;
  [115, 225, 345, 468].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 6 Radial paved walkways leading directly from central hub to each endpoint pavilion
  for (let i = 0; i < PILLARS_3D.length; i++) {
    const angle = -Math.PI / 2 + (i / PILLARS_3D.length) * Math.PI * 2;
    const endR = (STATION_RADIUS / (ARENA_RADIUS + 0.5)) * (size / 2);
    const ex = cx + Math.cos(angle) * endR;
    const ey = cy + Math.sin(angle) * endR;

    // Walkway band
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(30, 58, 138, 0.34)' : 'rgba(219, 234, 254, 0.85)';
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Center guide stripe in endpoint accent color
    ctx.strokeStyle = PILLARS_3D[i].accentHex;
    ctx.globalAlpha = isDark ? 0.55 : 0.4;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 65, cy + Math.sin(angle) * 65);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.restore();

    // Endpoint floor landing pad circle
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(ex, ey, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PILLARS_3D[i].accentHex;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Central Hub Medallion
  ctx.fillStyle = isDark ? '#0F172A' : '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#60A5FA' : '#1D4ED8';
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// Procedural soft radial contact shadow texture
function createShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(7, 12, 22, 0.65)');
  grad.addColorStop(0.55, 'rgba(7, 12, 22, 0.25)');
  grad.addColorStop(1, 'rgba(7, 12, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Lightweight procedural Web Audio synthesizer (zero external audio files)
class StudioSound {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq: number, endFreq: number, dur: number, type: OscillatorType = 'sine', gain = 0.08) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  playJump() {
    this.playTone(260, 580, 0.14, 'triangle', 0.09);
  }
  playWave() {
    this.playTone(520, 740, 0.12, 'sine', 0.07);
    window.setTimeout(() => this.playTone(680, 920, 0.14, 'sine', 0.07), 90);
  }
  playStationPing() {
    this.playTone(440, 660, 0.12, 'sine', 0.055);
  }
  playCollect(combo: number) {
    const base = 520 + Math.min(combo, 6) * 70;
    this.playTone(base, base * 1.35, 0.16, 'triangle', 0.1);
  }
  playHit() {
    this.playTone(190, 75, 0.22, 'sawtooth', 0.09);
  }
  playWin() {
    [523, 659, 784, 1046].forEach((n, idx) => {
      window.setTimeout(() => this.playTone(n, n * 1.04, 0.2, 'triangle', 0.09), idx * 95);
    });
  }
}

// Composite 14-part articulated 3D Studio Character ("A&I Companion Avatar")
interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  coreRing: THREE.Mesh;
  shadow: THREE.Mesh;
  hitProxy: THREE.Mesh;
}

function buildCharacter(shadowTex: THREE.CanvasTexture, castShadow: boolean): CharacterRig {
  const root = new THREE.Group();
  root.name = 'ai-character-root';

  const ceramicWhite = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.15,
    roughness: 0.34,
  });
  const cobaltArmor = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.55,
    roughness: 0.26,
  });
  const darkJoint = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.45,
    roughness: 0.68,
  });
  const brushedTitanium = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.24,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x060b16,
    metalness: 0.2,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.0,
    roughness: 0.2,
    metalness: 0.1,
  });
  const thrusterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x2563eb,
    emissiveIntensity: 1.2,
    roughness: 0.25,
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.55),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.2, 16), darkJoint);
  pelvis.position.y = 0.64;
  pelvis.castShadow = castShadow;
  bodyPivot.add(pelvis);

  const torsoShape = new THREE.Shape();
  torsoShape.moveTo(-0.32, -0.26);
  torsoShape.lineTo(0.32, -0.26);
  torsoShape.lineTo(0.38, 0.28);
  torsoShape.lineTo(-0.38, 0.28);
  torsoShape.closePath();
  const torsoGeo = new THREE.ExtrudeGeometry(torsoShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  torsoGeo.center();
  const torso = new THREE.Mesh(torsoGeo, ceramicWhite);
  torso.position.set(0, 1.02, 0);
  torso.castShadow = castShadow;
  bodyPivot.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.08), cobaltArmor);
  chestPlate.position.set(0, 1.07, 0.22);
  chestPlate.castShadow = castShadow;
  bodyPivot.add(chestPlate);

  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 12, 24), eyeGlowMat);
  coreRing.position.set(0, 1.07, 0.27);
  bodyPivot.add(coreRing);

  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.18), darkJoint);
  packBody.position.set(0, 1.04, -0.27);
  packBody.castShadow = castShadow;
  bodyPivot.add(packBody);

  const nozzleGeo = new THREE.CylinderGeometry(0.06, 0.09, 0.16, 12);
  const thrusterLeft = new THREE.Mesh(nozzleGeo, thrusterMat.clone());
  thrusterLeft.position.set(-0.14, 0.82, -0.28);
  bodyPivot.add(thrusterLeft);
  const thrusterRight = new THREE.Mesh(nozzleGeo, thrusterMat.clone());
  thrusterRight.position.set(0.14, 0.82, -0.28);
  bodyPivot.add(thrusterRight);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 12), darkJoint);
  neck.position.set(0, 1.38, 0);
  bodyPivot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, 0);
  bodyPivot.add(headGroup);

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 0.56), ceramicWhite);
  helmet.castShadow = castShadow;
  headGroup.add(helmet);

  const helmetCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.48), cobaltArmor);
  helmetCap.position.set(0, 0.26, -0.02);
  helmetCap.castShadow = castShadow;
  headGroup.add(helmetCap);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.08), visorMat);
  visor.position.set(0, -0.01, 0.27);
  headGroup.add(visor);

  const eyeGeo = new THREE.CapsuleGeometry(0.042, 0.055, 6, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeGlowMat);
  leftEye.position.set(-0.13, 0.0, 0.315);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeGlowMat);
  rightEye.position.set(0.13, 0.0, 0.315);
  headGroup.add(rightEye);

  const earGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.08, 14);
  const earL = new THREE.Mesh(earGeo, brushedTitanium);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.36, 0, 0);
  headGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, brushedTitanium);
  earR.rotation.z = Math.PI / 2;
  earR.position.set(0.36, 0, 0);
  headGroup.add(earR);

  const antennaStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.02, 0.22, 8),
    brushedTitanium,
  );
  antennaStem.position.set(0.24, 0.36, -0.06);
  antennaStem.rotation.z = -0.18;
  headGroup.add(antennaStem);

  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), eyeGlowMat);
  antennaTip.position.set(0.26, 0.47, -0.06);
  headGroup.add(antennaTip);

  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.47, 1.24, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), cobaltArmor);
    shoulder.castShadow = castShadow;
    pivot.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), ceramicWhite);
    upper.position.set(side * 0.03, -0.2, 0);
    upper.castShadow = castShadow;
    pivot.add(upper);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.14, 12), darkJoint);
    cuff.position.set(side * 0.04, -0.39, 0.03);
    pivot.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), brushedTitanium);
    hand.position.set(side * 0.04, -0.49, 0.04);
    pivot.add(hand);
    return pivot;
  };
  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  const makeLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.18, 0.58, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), darkJoint);
    thigh.position.set(0, -0.22, 0);
    thigh.castShadow = castShadow;
    pivot.add(thigh);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.18, 0.2), ceramicWhite);
    shin.position.set(0, -0.43, 0.02);
    shin.castShadow = castShadow;
    pivot.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.3), cobaltArmor);
    boot.position.set(0, -0.52, 0.06);
    boot.castShadow = castShadow;
    pivot.add(boot);
    return pivot;
  };
  const leftLegPivot = makeLeg(-1);
  const rightLegPivot = makeLeg(1);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.2, 0.95),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.position.set(0, 1.1, 0);
  hitProxy.userData = { kind: 'character' };
  bodyPivot.add(hitProxy);

  return {
    root,
    bodyPivot,
    headGroup,
    leftEye,
    rightEye,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    thrusterLeft,
    thrusterRight,
    coreRing,
    shadow,
    hitProxy,
  };
}

// Composite architectural planter tree prop (4 distinct parts, grounded at y = 0)
function buildStudioTree(castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  const planterMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.72,
    metalness: 0.2,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.7,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.88,
    metalness: 0.05,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.65,
    metalness: 0.05,
  });

  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.36, 8), planterMat);
  planter.position.y = 0.18;
  planter.castShadow = castShadow;
  planter.receiveShadow = castShadow;
  g.add(planter);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 8, 8), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.36;
  g.add(rim);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.78, 8), trunkMat);
  trunk.position.y = 0.74;
  trunk.castShadow = castShadow;
  g.add(trunk);

  const lowerCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), leafMat);
  lowerCrown.position.y = 1.32;
  lowerCrown.castShadow = castShadow;
  g.add(lowerCrown);

  const upperCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafMat);
  upperCrown.position.set(0.08, 1.72, -0.05);
  upperCrown.castShadow = castShadow;
  g.add(upperCrown);

  return g;
}

// Composite modern architectural studio bench (4 parts, grounded at y = 0)
function buildStudioBench(castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.38,
    metalness: 0.15,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.68,
    metalness: 0.55,
  });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.38), seatMat);
  seat.position.y = 0.34;
  seat.castShadow = castShadow;
  g.add(seat);

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.34), legMat);
  legL.position.set(-0.44, 0.17, 0);
  g.add(legL);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.34), legMat);
  legR.position.set(0.44, 0.17, 0);
  g.add(legR);

  return g;
}

export function ConsultancyScene3D({
  variant = 'hero',
  isDark,
  onSelectPillar,
  onNavigate,
  onUnlockCoupon,
  heightClass = 'h-[410px] sm:h-[470px] lg:h-[510px]',
}: ConsultancyScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const soundRef = useRef<StudioSound>(new StudioSound());

  const [mode, setMode] = useState<SceneMode>('sim');
  const [gamePhase, setGamePhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [orbsCollected, setOrbsCollected] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [shields, setShields] = useState(3);
  const [hudOpen, setHudOpen] = useState(true);
  const [showWalkPad, setShowWalkPad] = useState(false);
  const [autoTour, setAutoTour] = useState(true);
  const [soundMuted, setSoundMuted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Walk or tap any endpoint label — insights pop up automatically nearby!',
  );
  const [nearbyStationIdx, setNearbyStationIdx] = useState<number | null>(null);
  const [activeStationIdx, setActiveStationIdx] = useState<number | null>(null);
  const [couponClaimed, setCouponClaimed] = useState(false);

  // Refs bridging React UI -> Three.js animation loop without remounting WebGL
  const isDarkRef = useRef(isDark);
  const modeRef = useRef<SceneMode>(mode);
  const gamePhaseRef = useRef<GamePhase>(gamePhase);
  const autoTourRef = useRef<boolean>(autoTour);
  const dismissedStationRef = useRef<number | null>(null);
  const onSelectPillarRef = useRef(onSelectPillar);
  const keysRef = useRef<{ up: boolean; down: boolean; left: boolean; right: boolean }>({
    up: false,
    down: false,
    left: false,
    right: false,
  });
  const actionsRef = useRef<{
    triggerWave: () => void;
    triggerJump: () => void;
    walkToStation: (idx: number) => void;
    startGame: () => void;
    exitGame: () => void;
    recenterCamera: () => void;
  }>({
    triggerWave: () => {},
    triggerJump: () => {},
    walkToStation: () => {},
    startGame: () => {},
    exitGame: () => {},
    recenterCamera: () => {},
  });

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    gamePhaseRef.current = gamePhase;
  }, [gamePhase]);

  useEffect(() => {
    autoTourRef.current = autoTour;
  }, [autoTour]);

  useEffect(() => {
    onSelectPillarRef.current = onSelectPillar;
  }, [onSelectPillar]);

  useEffect(() => {
    soundRef.current.muted = soundMuted;
  }, [soundMuted]);

  // Mount Three.js scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let viewWidth = Math.max(300, container.clientWidth);
    let viewHeight = Math.max(320, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.setSize(viewWidth, viewHeight, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const applyThemeColors = (dark: boolean) => {
      const bgHex = dark ? 0x080f1e : 0xeaf0f8;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, 0.025);
    };
    applyThemeColors(isDarkRef.current);

    // Mandatory Studio Environment Reflections (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(45, viewWidth / viewHeight, 0.1, 120);
    camera.position.set(0, 7.6, 12.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 4.8;
    controls.maxDistance = 19.5;
    controls.enablePan = false;
    controls.target.set(0, 1.0, 0);

    let userOrbiting = false;
    controls.addEventListener('start', () => {
      userOrbiting = true;
    });
    controls.addEventListener('end', () => {
      userOrbiting = false;
    });

    // Warm/Cool 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(10, 15, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.9);
    rimLight.position.set(-10, 7, -10);
    scene.add(rimLight);

    // Expanded Circular Architectural Plaza + Extended Horizon Terrain
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let floorTex = createFloorTexture(isDarkRef.current);
    floorTex.anisotropy = maxAniso;

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.76,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const arenaDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(ARENA_RADIUS + 0.5, ARENA_RADIUS + 0.95, 0.28, 64),
      floorMat,
    );
    arenaDisk.position.y = -0.14;
    arenaDisk.receiveShadow = !isSoftwareGl;
    scene.add(arenaDisk);

    const outerGroundMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x070c16 : 0xe2e8f0,
      roughness: 0.92,
      metalness: 0.04,
    });
    const outerGround = new THREE.Mesh(new THREE.CircleGeometry(65, 48), outerGroundMat);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.29;
    scene.add(outerGround);

    // Central Walk-Over Landmark Compass Ring
    const hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.032, 10, 40),
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.65,
        metalness: 0.7,
        roughness: 0.25,
      }),
    );
    hubRing.rotation.x = Math.PI / 2;
    hubRing.position.y = 0.03;
    scene.add(hubRing);

    // Perimeter Architectural Light Bollards (36 instances -> single InstancedMesh)
    const postCount = 36;
    const postGeo = new THREE.CylinderGeometry(0.055, 0.085, 0.62, 8);
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.72,
      roughness: 0.24,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.3,
    });
    const postInst = new THREE.InstancedMesh(postGeo, postMat, postCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < postCount; i++) {
      const a = (i / postCount) * Math.PI * 2;
      const r = ARENA_RADIUS + 0.32;
      dummy.position.set(Math.cos(a) * r, 0.31, Math.sin(a) * r);
      dummy.scale.setScalar(0.88 + (i % 3) * 0.08);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
      _colorTmp.setHex(i % 2 === 0 ? 0x2563eb : 0x64748b);
      postInst.setColorAt(i, _colorTmp);
    }
    postInst.computeBoundingSphere();
    scene.add(postInst);

    // 6 Landscaped Planter Trees & 6 Modern Benches in the gaps between walkways
    for (let i = 0; i < 6; i++) {
      const midAngle = -Math.PI / 2 + ((i + 0.5) / 6) * Math.PI * 2;

      const tree = buildStudioTree(!isSoftwareGl);
      tree.position.set(Math.cos(midAngle) * 7.85, 0, Math.sin(midAngle) * 7.85);
      tree.scale.setScalar(0.92 + (i % 3) * 0.09);
      scene.add(tree);

      const bench = buildStudioBench(!isSoftwareGl);
      bench.position.set(Math.cos(midAngle) * 3.85, 0, Math.sin(midAngle) * 3.85);
      bench.rotation.y = -midAngle + Math.PI / 2;
      scene.add(bench);
    }

    // 6 Composite Hexagonal Studio Endpoint Pavilions
    const stationPositions = getStationPositions();
    const stationCrystals: THREE.Mesh[] = [];
    const stationRings: THREE.Mesh[] = [];
    const clickableObjects: THREE.Object3D[] = [];

    const pillarArchMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.34,
    });
    const trimMetalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.78,
      roughness: 0.25,
    });

    PILLARS_3D.forEach((pillar, idx) => {
      const pos = stationPositions[idx];
      const stGroup = new THREE.Group();
      stGroup.position.copy(pos);
      // Face archway toward the central hub
      stGroup.lookAt(0, 0, 0);

      // 1. Stepped octagonal podium
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.92, 1.08, 0.16, 8),
        pillarArchMat,
      );
      base.position.y = 0.08;
      base.receiveShadow = !isSoftwareGl;
      stGroup.add(base);

      // 2. Glowing endpoint ring
      const accentColor = new THREE.Color(pillar.accentHex);
      const ringMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.036, 10, 32), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.17;
      stGroup.add(ring);
      stationRings.push(ring);

      // 3. Twin architectural archway columns + top lintel behind the crystal
      const colGeo = new THREE.BoxGeometry(0.14, 1.92, 0.16);
      const colL = new THREE.Mesh(colGeo, pillarArchMat);
      colL.position.set(-0.72, 1.08, -0.45);
      colL.castShadow = !isSoftwareGl;
      stGroup.add(colL);

      const colR = new THREE.Mesh(colGeo, pillarArchMat);
      colR.position.set(0.72, 1.08, -0.45);
      colR.castShadow = !isSoftwareGl;
      stGroup.add(colR);

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.2), trimMetalMat);
      lintel.position.set(0, 2.04, -0.45);
      lintel.castShadow = !isSoftwareGl;
      stGroup.add(lintel);

      const accentBar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.045, 0.22), ringMat);
      accentBar.position.set(0, 1.95, -0.45);
      stGroup.add(accentBar);

      // 4. Floating holographic crystal totem
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.34, 0),
        new THREE.MeshStandardMaterial({
          color: accentColor,
          emissive: accentColor,
          emissiveIntensity: 0.5,
          metalness: 0.45,
          roughness: 0.16,
        }),
      );
      crystal.position.y = 1.15;
      crystal.castShadow = !isSoftwareGl;
      stGroup.add(crystal);
      stationCrystals.push(crystal);

      // 5. Simplified tap proxy cylinder
      const proxy = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.15, 2.2, 12),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      proxy.position.y = 1.1;
      proxy.userData = { kind: 'station', idx };
      stGroup.add(proxy);
      clickableObjects.push(proxy);

      scene.add(stGroup);
    });

    // Articulated 3D Character
    const shadowTex = createShadowTexture();
    const character = buildCharacter(shadowTex, !isSoftwareGl);
    scene.add(character.root);
    clickableObjects.push(character.hitProxy);

    // Tap Destination Marker Ring
    const targetMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.42, 24),
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      }),
    );
    targetMarker.rotation.x = -Math.PI / 2;
    targetMarker.position.y = 0.04;
    scene.add(targetMarker);

    // Playable 3D Game Entities: Golden Orbs & 3 Patrolling Red Bug Drones
    const gameGroup = new THREE.Group();
    gameGroup.visible = false;
    scene.add(gameGroup);

    const orbGroup = new THREE.Group();
    const orbCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 1),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        metalness: 0.75,
        roughness: 0.16,
      }),
    );
    const orbHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.032, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
      }),
    );
    orbGroup.add(orbCore, orbHalo);
    orbGroup.position.set(2.5, 0.95, 1.8);
    gameGroup.add(orbGroup);

    interface BugDrone {
      group: THREE.Group;
      angle: number;
      radius: number;
      speed: number;
      phase: number;
    }
    const bugDrones: BugDrone[] = [
      { group: new THREE.Group(), angle: 0.4, radius: 2.5, speed: 1.0, phase: 0 },
      { group: new THREE.Group(), angle: 2.6, radius: 4.5, speed: -0.78, phase: 1.6 },
      { group: new THREE.Group(), angle: 4.9, radius: 6.4, speed: 0.65, phase: 3.1 },
    ];
    const bugBodyMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.55,
      metalness: 0.5,
      roughness: 0.28,
    });
    const bugRingMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.7,
      roughness: 0.35,
    });
    bugDrones.forEach((d) => {
      const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), bugBodyMat);
      hull.position.y = 0.55;
      const bumper = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 18), bugRingMat);
      bumper.rotation.x = Math.PI / 2;
      bumper.position.y = 0.52;
      d.group.add(hull, bumper);
      gameGroup.add(d.group);
    });

    // Character Kinematics & Simulation/Game Closure State
    const charPos = new THREE.Vector3(0, 0, 0.9);
    let charYaw = 0;
    let charY = 0;
    let charVy = 0;
    let walkCycle = 0;
    let waveTimer = 1.25;
    let blinkTimer = 2.6;
    let invulnTimer = 0;
    let simTarget: THREE.Vector3 | null = null;
    let simPatrolTimer = 1.8;
    let simPatrolStation = 0;
    let lastNearbyIdx: number | null = null;
    const pointerLookWorld = new THREE.Vector3(0, 1.5, 6);
    let markerOpacity = 0;

    // Live game counters
    let gScore = 0;
    let gOrbs = 0;
    let gShields = 3;
    let gTime = GAME_DURATION;
    let gCombo = 0;
    let gLastDisplayedSec = GAME_DURATION;

    const respawnOrb = () => {
      for (let attempt = 0; attempt < 14; attempt++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.6 + Math.random() * (ARENA_RADIUS - 2.6);
        const nx = Math.cos(a) * r;
        const nz = Math.sin(a) * r;
        if (Math.hypot(nx - charPos.x, nz - charPos.z) > 2.4) {
          orbGroup.position.set(nx, 0.95, nz);
          return;
        }
      }
      orbGroup.position.set(-charPos.x * 0.65, 0.95, -charPos.z * 0.65);
    };

    actionsRef.current = {
      triggerWave: () => {
        waveTimer = 1.4;
        if (charY <= 0.01) charVy = 4.2;
        soundRef.current.playWave();
        setStatusMessage('A&I Guide waved hello! Walk to any of the 6 endpoints for live insights.');
      },
      triggerJump: () => {
        if (charY <= 0.02) {
          charVy = 7.0;
          soundRef.current.playJump();
        }
      },
      walkToStation: (idx: number) => {
        if (modeRef.current === 'game') return;
        const st = stationPositions[idx];
        // Walk cleanly to the front edge of the pavilion landing pad
        simTarget = new THREE.Vector3(st.x * 0.72, 0, st.z * 0.72);
        targetMarker.position.set(simTarget.x, 0.04, simTarget.z);
        markerOpacity = 1;
        dismissedStationRef.current = null;
        setActiveStationIdx(idx);
        setAutoTour(false);
        setStatusMessage(`Walking to ${PILLARS_3D[idx].index} · ${PILLARS_3D[idx].title}...`);
      },
      recenterCamera: () => {
        camera.position.set(charPos.x, 7.2, charPos.z + 11.4);
        controls.target.set(charPos.x, 1.0, charPos.z);
        controls.update();
      },
      startGame: () => {
        gScore = 0;
        gOrbs = 0;
        gShields = 3;
        gTime = GAME_DURATION;
        gCombo = 0;
        gLastDisplayedSec = GAME_DURATION;
        invulnTimer = 0;
        charPos.set(0, 0, 0.8);
        charY = 0;
        charVy = 0;
        simTarget = null;
        lastNearbyIdx = null;
        setNearbyStationIdx(null);
        respawnOrb();
        gameGroup.visible = true;
        setScore(0);
        setOrbsCollected(0);
        setShields(3);
        setTimeLeft(GAME_DURATION);
        setMode('game');
        setGamePhase('playing');
        setStatusMessage('Collect 5 Golden Orbs & jump over red Bug Drones to unlock FIRST100!');
        soundRef.current.playWave();
      },
      exitGame: () => {
        gameGroup.visible = false;
        setMode('sim');
        setGamePhase('ready');
        setStatusMessage('Explore Mode · Tap floor, use Walk Pad / WASD, or tap any endpoint.');
      },
    };

    // Raycaster & Pointer Interactions
    const raycaster = new THREE.Raycaster();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverTime = 0;

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 45) return;
      lastHoverTime = now;
      updatePointerNdc(e);
      raycaster.setFromCamera(_ndc, camera);
      if (raycaster.ray.intersectPlane(_rayPlane, _rayHit)) {
        pointerLookWorld.set(_rayHit.x, 1.4, _rayHit.z);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 10) return;
      updatePointerNdc(e);
      raycaster.setFromCamera(_ndc, camera);

      if (modeRef.current === 'game' && gamePhaseRef.current === 'playing') {
        if (raycaster.ray.intersectPlane(_rayPlane, _rayHit)) {
          const clampedDist = Math.min(Math.hypot(_rayHit.x, _rayHit.z), ARENA_RADIUS - 0.6);
          const ang = Math.atan2(_rayHit.z, _rayHit.x);
          simTarget = new THREE.Vector3(Math.cos(ang) * clampedDist, 0, Math.sin(ang) * clampedDist);
          targetMarker.position.set(simTarget.x, 0.04, simTarget.z);
          markerOpacity = 0.9;
        }
        return;
      }

      const hits = raycaster.intersectObjects(clickableObjects, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.kind === 'character') {
          actionsRef.current.triggerWave();
          return;
        }
        if (data.kind === 'station') {
          const idx = data.idx as number;
          actionsRef.current.walkToStation(idx);
          return;
        }
      }

      // Tap anywhere on the expanded plaza floor -> walk there
      if (raycaster.ray.intersectPlane(_rayPlane, _rayHit)) {
        const dist = Math.hypot(_rayHit.x, _rayHit.z);
        if (dist <= ARENA_RADIUS - 0.45) {
          simTarget = new THREE.Vector3(_rayHit.x, 0, _rayHit.z);
          targetMarker.position.set(_rayHit.x, 0.04, _rayHit.z);
          markerOpacity = 1;
          setAutoTour(false);
          setStatusMessage('Walking across studio plaza...');
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Keyboard controls work in BOTH Explore Mode & 3D Game Mode!
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        keysRef.current.up = true;
        if (modeRef.current === 'sim') setAutoTour(false);
        if (modeRef.current === 'game') e.preventDefault();
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        keysRef.current.down = true;
        if (modeRef.current === 'sim') setAutoTour(false);
        if (modeRef.current === 'game') e.preventDefault();
      } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        keysRef.current.left = true;
        if (modeRef.current === 'sim') setAutoTour(false);
        if (modeRef.current === 'game') e.preventDefault();
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        keysRef.current.right = true;
        if (modeRef.current === 'sim') setAutoTour(false);
        if (modeRef.current === 'game') e.preventDefault();
      } else if (e.code === 'Space' && modeRef.current === 'game') {
        actionsRef.current.triggerJump();
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keysRef.current.up = false;
      if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keysRef.current.down = false;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keysRef.current.left = false;
      if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      const nextW = Math.max(280, Math.round(entry.contentRect.width));
      const nextH = Math.max(280, Math.round(entry.contentRect.height));
      if (nextW === viewWidth && nextH === viewHeight) return;
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) return;
        viewWidth = nextW;
        viewHeight = nextH;
        camera.aspect = viewWidth / viewHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(viewWidth, viewHeight, false);
      });
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let appliedDark = isDarkRef.current;
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // Sync theme live without rebuilding WebGL context
      if (appliedDark !== isDarkRef.current) {
        appliedDark = isDarkRef.current;
        applyThemeColors(appliedDark);
        outerGroundMat.color.setHex(appliedDark ? 0x070c16 : 0xe2e8f0);
        const nextFloor = createFloorTexture(appliedDark);
        nextFloor.anisotropy = maxAniso;
        floorMat.map = nextFloor;
        floorMat.needsUpdate = true;
        floorTex.dispose();
        floorTex = nextFloor;
      }

      // Animate 6 Endpoint Crystals & Highlight Nearest Ring
      stationCrystals.forEach((c, idx) => {
        c.rotation.y = elapsed * 0.95 + idx * 1.1;
        c.position.y = 1.15 + Math.sin(elapsed * 2.2 + idx) * 0.12;
        const ringMat = stationRings[idx].material as THREE.MeshStandardMaterial;
        ringMat.emissiveIntensity = lastNearbyIdx === idx ? 1.8 : 0.75;
      });

      if (markerOpacity > 0.01) {
        markerOpacity = THREE.MathUtils.damp(markerOpacity, 0, 3.2, dt);
        (targetMarker.material as THREE.MeshBasicMaterial).opacity = markerOpacity;
        const s = 1 + (1 - markerOpacity) * 0.45;
        targetMarker.scale.set(s, s, 1);
      }

      let moveSpeed = 0;
      const isPlayingGame = modeRef.current === 'game' && gamePhaseRef.current === 'playing';

      // Directional input shared between Explore Mode & Game Mode
      let dx = 0;
      let dz = 0;
      if (keysRef.current.up) dz -= 1;
      if (keysRef.current.down) dz += 1;
      if (keysRef.current.left) dx -= 1;
      if (keysRef.current.right) dx += 1;
      const hasManualPadInput = dx !== 0 || dz !== 0;

      if (isPlayingGame) {
        gTime = Math.max(0, gTime - dt);
        const displaySec = Math.ceil(gTime);
        if (displaySec !== gLastDisplayedSec) {
          gLastDisplayedSec = displaySec;
          setTimeLeft(displaySec);
        }
        if (gTime <= 0) {
          setGamePhase(gOrbs >= TARGET_ORBS ? 'won' : 'gameover');
          if (gOrbs >= TARGET_ORBS) soundRef.current.playWin();
        }

        if (hasManualPadInput) {
          simTarget = null;
          const len = Math.hypot(dx, dz);
          dx /= len;
          dz /= len;
          const speed = 5.4;
          charPos.x += dx * speed * dt;
          charPos.z += dz * speed * dt;
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - charYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          charYaw += diff * Math.min(1, dt * 12);
          moveSpeed = 1;
        } else if (simTarget) {
          const tx = simTarget.x - charPos.x;
          const tz = simTarget.z - charPos.z;
          const dist = Math.hypot(tx, tz);
          if (dist > 0.2) {
            const step = Math.min(dist, 5.1 * dt);
            charPos.x += (tx / dist) * step;
            charPos.z += (tz / dist) * step;
            const desiredYaw = Math.atan2(tx, tz);
            let diff = desiredYaw - charYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            charYaw += diff * Math.min(1, dt * 10);
            moveSpeed = 1;
          } else {
            simTarget = null;
          }
        }

        const rad = Math.hypot(charPos.x, charPos.z);
        if (rad > ARENA_RADIUS - 0.6) {
          charPos.x = (charPos.x / rad) * (ARENA_RADIUS - 0.6);
          charPos.z = (charPos.z / rad) * (ARENA_RADIUS - 0.6);
        }

        // Golden Orb Collection
        orbGroup.rotation.y = elapsed * 2.4;
        orbHalo.rotation.x = elapsed * 2.0;
        orbGroup.position.y = 0.92 + Math.sin(elapsed * 4.2) * 0.16;

        const orbDist = Math.hypot(
          charPos.x - orbGroup.position.x,
          charPos.z - orbGroup.position.z,
        );
        if (orbDist < 1.0 && Math.abs(charY + 0.9 - orbGroup.position.y) < 1.35) {
          gOrbs += 1;
          gCombo += 1;
          gScore += 100 + (gCombo - 1) * 25;
          setOrbsCollected(gOrbs);
          setScore(gScore);
          soundRef.current.playCollect(gCombo);
          waveTimer = 0.5;
          if (gOrbs >= TARGET_ORBS) {
            setGamePhase('won');
            soundRef.current.playWin();
            setStatusMessage('Victory! You unlocked FIRST100 (60% OFF)!');
          } else {
            respawnOrb();
            setStatusMessage(
              `Orb ${gOrbs}/${TARGET_ORBS} collected! ${TARGET_ORBS - gOrbs} left to unlock 60% OFF.`,
            );
          }
        }

        // Patrolling Bug Drones
        if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
        bugDrones.forEach((d) => {
          d.angle += d.speed * dt;
          const bx = Math.cos(d.angle) * d.radius;
          const bz = Math.sin(d.angle) * d.radius;
          d.group.position.set(bx, Math.sin(elapsed * 5 + d.phase) * 0.08, bz);
          d.group.rotation.y = -d.angle;

          const hitDist = Math.hypot(charPos.x - bx, charPos.z - bz);
          if (hitDist < 0.8 && charY < 0.72 && invulnTimer <= 0) {
            invulnTimer = 1.35;
            gCombo = 0;
            gShields = Math.max(0, gShields - 1);
            setShields(gShields);
            charVy = 4.5;
            soundRef.current.playHit();
            if (gShields <= 0) {
              setGamePhase('gameover');
              setStatusMessage('Shields depleted! Tap Restart to try again for FIRST100.');
            } else {
              setStatusMessage('Watch out for Bug Drones — tap Jump (Space) to hop over them!');
            }
          }
        });

        // Smooth Third-Person Chase Camera in Game Mode
        _vCamTarget.set(charPos.x * 0.72, 6.2, charPos.z * 0.72 + 8.6);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _vCamTarget.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _vCamTarget.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _vCamTarget.z, 4.5, dt);
        _vLookTarget.set(charPos.x * 0.85, 0.9, charPos.z * 0.85);
        controls.target.lerp(_vLookTarget, Math.min(1, dt * 6));
      } else {
        // EXPLORE & AUTO-INSIGHT SIMULATION MODE
        if (hasManualPadInput) {
          simTarget = null;
          const len = Math.hypot(dx, dz);
          dx /= len;
          dz /= len;
          const speed = 4.4;
          charPos.x += dx * speed * dt;
          charPos.z += dz * speed * dt;
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - charYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          charYaw += diff * Math.min(1, dt * 11);
          moveSpeed = 0.95;
        } else if (simTarget) {
          const tx = simTarget.x - charPos.x;
          const tz = simTarget.z - charPos.z;
          const dist = Math.hypot(tx, tz);
          if (dist > 0.2) {
            const step = Math.min(dist, 3.65 * dt);
            charPos.x += (tx / dist) * step;
            charPos.z += (tz / dist) * step;
            const desiredYaw = Math.atan2(tx, tz);
            let diff = desiredYaw - charYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            charYaw += diff * Math.min(1, dt * 8.5);
            moveSpeed = 0.85;
          } else {
            simTarget = null;
            waveTimer = 0.85;
            simPatrolTimer = 5.4;
          }
        } else if (autoTourRef.current) {
          // Gentle autonomous guided tour visiting all 6 endpoints
          simPatrolTimer -= dt;
          if (simPatrolTimer <= 0) {
            const st = stationPositions[simPatrolStation];
            simTarget = new THREE.Vector3(st.x * 0.72, 0, st.z * 0.72);
            simPatrolStation = (simPatrolStation + 1) % stationPositions.length;
            simPatrolTimer = 6.2;
          }
        }

        // Clamp within expanded walkable plaza
        const rad = Math.hypot(charPos.x, charPos.z);
        if (rad > ARENA_RADIUS - 0.65) {
          charPos.x = (charPos.x / rad) * (ARENA_RADIUS - 0.65);
          charPos.z = (charPos.z / rad) * (ARENA_RADIUS - 0.65);
        }

        // Smoothly follow character with OrbitControls target without fighting user drags
        if (!userOrbiting) {
          controls.target.x = THREE.MathUtils.damp(controls.target.x, charPos.x * 0.65, 3.2, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, 1.0, 3.2, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, charPos.z * 0.65, 3.2, dt);
        }

        // Automatic Proximity Detection for the 6 Endpoints
        let closestIdx: number | null = null;
        let closestDist = Infinity;
        for (let i = 0; i < stationPositions.length; i++) {
          const d = Math.hypot(
            charPos.x - stationPositions[i].x,
            charPos.z - stationPositions[i].z,
          );
          if (d < closestDist) {
            closestDist = d;
            closestIdx = i;
          }
        }

        if (closestIdx !== null && closestDist <= PROXIMITY_ENTER) {
          if (dismissedStationRef.current !== closestIdx && lastNearbyIdx !== closestIdx) {
            lastNearbyIdx = closestIdx;
            setNearbyStationIdx(closestIdx);
            setActiveStationIdx(closestIdx);
            setStatusMessage(
              `At ${PILLARS_3D[closestIdx].index} · ${PILLARS_3D[closestIdx].title}`,
            );
            soundRef.current.playStationPing();
          }
        } else if (closestDist > PROXIMITY_EXIT) {
          if (lastNearbyIdx !== null) {
            lastNearbyIdx = null;
            setNearbyStationIdx(null);
          }
          dismissedStationRef.current = null;
        }
      }

      // Vertical Jump & Gravity Physics
      if (charY > 0 || charVy > 0) {
        charY += charVy * dt;
        charVy -= 17.5 * dt;
        if (charY <= 0) {
          charY = 0;
          charVy = 0;
        }
      }

      // Apply Character Transform & Kinematics
      character.root.position.set(charPos.x, 0, charPos.z);
      character.root.rotation.y = charYaw;
      character.bodyPivot.position.y =
        charY +
        (moveSpeed > 0.1 && charY <= 0.01
          ? Math.abs(Math.sin(walkCycle)) * 0.09
          : Math.sin(elapsed * 2.4) * 0.03);

      const shadowScale = Math.max(0.45, 1 - charY * 0.24);
      character.shadow.scale.set(shadowScale, shadowScale, 1);
      (character.shadow.material as THREE.MeshBasicMaterial).opacity = 0.48 * shadowScale;

      character.bodyPivot.visible = invulnTimer <= 0 || Math.floor(invulnTimer * 14) % 2 === 0;

      if (moveSpeed > 0.1 && charY <= 0.05) {
        walkCycle += dt * (isPlayingGame ? 13.0 : 9.0);
        const swing = Math.sin(walkCycle) * 0.62;
        character.leftLegPivot.rotation.x = swing;
        character.rightLegPivot.rotation.x = -swing;
        character.leftArmPivot.rotation.x = -swing * 0.72;
        if (waveTimer <= 0) {
          character.rightArmPivot.rotation.x = swing * 0.72;
          character.rightArmPivot.rotation.z = THREE.MathUtils.damp(
            character.rightArmPivot.rotation.z,
            0,
            8,
            dt,
          );
        }
      } else if (charY > 0.05) {
        character.leftLegPivot.rotation.x = THREE.MathUtils.damp(
          character.leftLegPivot.rotation.x,
          -0.45,
          10,
          dt,
        );
        character.rightLegPivot.rotation.x = THREE.MathUtils.damp(
          character.rightLegPivot.rotation.x,
          0.35,
          10,
          dt,
        );
        character.leftArmPivot.rotation.x = THREE.MathUtils.damp(
          character.leftArmPivot.rotation.x,
          -0.9,
          10,
          dt,
        );
        character.rightArmPivot.rotation.x = THREE.MathUtils.damp(
          character.rightArmPivot.rotation.x,
          -0.9,
          10,
          dt,
        );
      } else {
        character.leftLegPivot.rotation.x = THREE.MathUtils.damp(
          character.leftLegPivot.rotation.x,
          0,
          8,
          dt,
        );
        character.rightLegPivot.rotation.x = THREE.MathUtils.damp(
          character.rightLegPivot.rotation.x,
          0,
          8,
          dt,
        );
        character.leftArmPivot.rotation.x = THREE.MathUtils.damp(
          character.leftArmPivot.rotation.x,
          0,
          8,
          dt,
        );
        if (waveTimer <= 0) {
          character.rightArmPivot.rotation.x = THREE.MathUtils.damp(
            character.rightArmPivot.rotation.x,
            0,
            8,
            dt,
          );
          character.rightArmPivot.rotation.z = THREE.MathUtils.damp(
            character.rightArmPivot.rotation.z,
            0,
            8,
            dt,
          );
        }
      }

      if (waveTimer > 0) {
        waveTimer = Math.max(0, waveTimer - dt);
        character.rightArmPivot.rotation.x = THREE.MathUtils.damp(
          character.rightArmPivot.rotation.x,
          -2.55,
          12,
          dt,
        );
        character.rightArmPivot.rotation.z = Math.sin(elapsed * 16) * 0.32 + 0.35;
      }

      const lookPos = isPlayingGame ? orbGroup.position : pointerLookWorld;
      _vA.subVectors(lookPos, charPos);
      const worldAngleToTarget = Math.atan2(_vA.x, _vA.z);
      let relHeadYaw = worldAngleToTarget - charYaw;
      while (relHeadYaw > Math.PI) relHeadYaw -= Math.PI * 2;
      while (relHeadYaw < -Math.PI) relHeadYaw += Math.PI * 2;
      const clampedHeadYaw = THREE.MathUtils.clamp(relHeadYaw, -0.78, 0.78);
      character.headGroup.rotation.y = THREE.MathUtils.damp(
        character.headGroup.rotation.y,
        clampedHeadYaw,
        7,
        dt,
      );
      character.headGroup.rotation.x = THREE.MathUtils.damp(
        character.headGroup.rotation.x,
        charY > 0.1 ? -0.15 : Math.sin(elapsed * 1.4) * 0.05,
        6,
        dt,
      );

      blinkTimer -= dt;
      let eyeScaleY = 1;
      if (blinkTimer <= 0) {
        if (blinkTimer > -0.13) {
          eyeScaleY = 0.12;
        } else {
          blinkTimer = 2.6 + Math.random() * 2.8;
        }
      }
      character.leftEye.scale.y = eyeScaleY;
      character.rightEye.scale.y = eyeScaleY;

      const flare = charY > 0.06 ? 2.8 : 0.7 + Math.sin(elapsed * 7) * 0.25;
      (character.thrusterLeft.material as THREE.MeshStandardMaterial).emissiveIntensity = flare;
      (character.thrusterRight.material as THREE.MeshStandardMaterial).emissiveIntensity = flare;
      character.coreRing.rotation.z = elapsed * 1.6;

      controls.update();
      renderer.render(scene, camera);

      // Project 6 Endpoint 3D Name Labels onto DOM (Zero React re-renders per frame!)
      if (modeRef.current === 'sim') {
        for (let i = 0; i < stationPositions.length; i++) {
          const el = labelRefs.current[i];
          if (!el) continue;
          const pos = stationPositions[i];
          _projVec.set(pos.x, 2.48, pos.z);
          _projVec.project(camera);

          const isInFront = _projVec.z > -1 && _projVec.z < 1;
          const sx = (_projVec.x * 0.5 + 0.5) * viewWidth;
          const sy = (-_projVec.y * 0.5 + 0.5) * viewHeight;
          const inBounds = sx > 24 && sx < viewWidth - 24 && sy > 46 && sy < viewHeight - 66;

          if (isInFront && inBounds) {
            el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
          } else {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          }
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.dispose();
      envTarget.dispose();
      floorTex.dispose();
      shadowTex.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  const bindPad = (dir: 'up' | 'down' | 'left' | 'right') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      keysRef.current[dir] = true;
      if (modeRef.current === 'sim') setAutoTour(false);
    },
    onPointerUp: () => {
      keysRef.current[dir] = false;
    },
    onPointerLeave: () => {
      keysRef.current[dir] = false;
    },
    onPointerCancel: () => {
      keysRef.current[dir] = false;
    },
  });

  const handleClaimCoupon = () => {
    setCouponClaimed(true);
    onUnlockCoupon?.('FIRST100');
  };

  const nearbyPillar = nearbyStationIdx !== null ? PILLARS_3D[nearbyStationIdx] : null;
  const showDpad = (mode === 'game' && gamePhase === 'playing') || (mode === 'sim' && showWalkPad);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#EAF0F8] dark:bg-[#080F1E] select-none`}
    >
      {/* Isolated WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-full touch-none" />

      {/* Always-Visible 3D-Projected Endpoint Name Labels (Zero React re-renders per frame) */}
      {mode === 'sim' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
          {PILLARS_3D.map((pillar, idx) => {
            const isNearby = nearbyStationIdx === idx;
            return (
              <button
                key={pillar.id}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => actionsRef.current.walkToStation(idx)}
                style={{ opacity: 0, left: 0, top: 0 }}
                className={`absolute px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-md transition-colors cursor-pointer ${
                  isNearby
                    ? 'bg-[#1D4ED8] text-white border-white/40'
                    : 'bg-[#0B1220]/90 hover:bg-[#1D4ED8] text-white border-white/15'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: pillar.accentHex }}
                />
                <span className="font-mono text-[10px] opacity-75">{pillar.index}</span>
                <span>{pillar.shortLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Minimal Top HUD (No backdrop-filter over WebGL!) */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-start justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto rounded-xl bg-[#0B1220]/92 text-white px-3 py-1.5 border border-white/12 max-w-[72%] sm:max-w-sm">
          {mode === 'sim' ? (
            <div className="space-y-0.5">
              <p className="text-[10px] font-mono text-[#93C5FD]">
                {variant === 'lab' ? '3D Walkable Studio Plaza' : '3D Studio Guide'} · 6 Endpoints
              </p>
              <p className="text-[11px] sm:text-xs text-slate-200 leading-snug truncate">
                {statusMessage}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-mono tabular-nums">
              <span className="text-amber-300 font-bold">
                ORBS {orbsCollected}/{TARGET_ORBS}
              </span>
              <span className="text-white">SCORE {score}</span>
              <span className={timeLeft <= 10 ? 'text-red-400 font-bold' : 'text-sky-300'}>
                {timeLeft}s
              </span>
              <span className="text-emerald-300">SHIELD {shields}/3</span>
            </div>
          )}
        </div>

        {/* Top-Right Compact Utility Controls: Auto-Tour + Recenter + Sound */}
        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          {mode === 'sim' && (
            <button
              type="button"
              onClick={() => {
                setAutoTour((prev) => {
                  const next = !prev;
                  setStatusMessage(
                    next
                      ? 'Auto-Tour on — strolling through all 6 endpoints.'
                      : 'Free Walk on — tap floor, endpoint names, or use WASD / Walk Pad.',
                  );
                  return next;
                });
              }}
              className={`h-9 px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                autoTour
                  ? 'bg-[#1D4ED8] text-white border-[#60A5FA]/40'
                  : 'bg-[#0B1220]/90 hover:bg-[#1D4ED8] text-slate-200 border-white/12'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{autoTour ? 'Tour On' : 'Free Walk'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundMuted((m) => !m)}
            aria-label={soundMuted ? 'Unmute 3D audio' : 'Mute 3D audio'}
            className="w-9 h-9 rounded-xl bg-[#0B1220]/90 hover:bg-[#1D4ED8] text-white border border-white/12 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Automatic Proximity Endpoint Insight Pop-Up (Appears automatically near any of the 6 stations) */}
      {mode === 'sim' && nearbyPillar && (
        <div className="absolute top-[64px] right-3 left-3 sm:left-auto sm:w-[310px] z-20 pointer-events-auto rounded-2xl bg-[#0B1220]/96 text-white border border-white/15 p-3.5 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#93C5FD]">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: nearbyPillar.accentHex }}
                />
                <span>
                  Endpoint {nearbyPillar.index} · Auto Insight
                </span>
              </div>
              <h3 className="mt-0.5 font-display text-sm sm:text-base font-bold text-white leading-snug truncate">
                {nearbyPillar.title}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">{nearbyPillar.subtitle}</p>
            </div>
            <button
              type="button"
              aria-label="Close endpoint popup"
              onClick={() => {
                dismissedStationRef.current = nearbyStationIdx;
                setNearbyStationIdx(null);
              }}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2 text-[11px] sm:text-xs text-slate-300 leading-relaxed line-clamp-2">
            {nearbyPillar.summary}
          </p>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {nearbyPillar.metrics.map((m) => (
              <div
                key={m.label}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10"
              >
                <p className="text-[10px] text-slate-400 truncate">{m.label}</p>
                <p className="text-xs font-mono font-bold text-white tabular-nums truncate">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(nearbyPillar.targetPage)}
                className="flex-1 min-h-[36px] px-3 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {nearbyPillar.ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectPillar(nearbyPillar)}
              className="min-h-[36px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              Specs
            </button>
          </div>
        </div>
      )}

      {/* Victory / Game-Over Overlay inside 3D Viewport */}
      {mode === 'game' && (gamePhase === 'won' || gamePhase === 'gameover') && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#070C16]/82">
          <div className="w-full max-w-sm rounded-2xl bg-[#0D1526] text-white border border-slate-700 p-5 text-center space-y-3.5 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-[#1D4ED8]/20 border border-[#60A5FA]/40 text-amber-300 flex items-center justify-center mx-auto">
              {gamePhase === 'won' ? (
                <Trophy className="w-6 h-6" />
              ) : (
                <Gamepad2 className="w-6 h-6" />
              )}
            </div>
            <div>
              <p className="text-xs font-mono text-[#93C5FD]">
                {gamePhase === 'won' ? 'MISSION COMPLETE' : 'TIME UP / SHIELDS DEPLETED'}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold">
                {gamePhase === 'won' ? '60% OFF Coupon Unlocked!' : `Score: ${score} pts`}
              </h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {gamePhase === 'won'
                  ? 'Use code FIRST100 to slash 60% off every service — Student Portfolios drop to $20!'
                  : `You collected ${orbsCollected}/${TARGET_ORBS} orbs. Collect 5 orbs to unlock FIRST100!`}
              </p>
            </div>

            {gamePhase === 'won' && (
              <button
                type="button"
                onClick={handleClaimCoupon}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Tag className="w-4 h-4" aria-hidden="true" />
                {couponClaimed ? 'FIRST100 Applied — Viewing Prices' : 'Apply FIRST100 (60% OFF)'}
              </button>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => actionsRef.current.startGame()}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-white text-[#0B1220] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Play Again
              </button>
              <button
                type="button"
                onClick={() => actionsRef.current.exitGame()}
                className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-600 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Back to Plaza
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Touch D-Pad + Jump Controls (Available in BOTH Game Mode & Explore Mode when Walk Pad is toggled) */}
      {showDpad && (
        <div className="absolute bottom-[74px] left-3 right-3 z-10 flex items-end justify-between pointer-events-none">
          <div className="pointer-events-auto grid grid-cols-3 gap-1 w-[128px]">
            <div />
            <button
              type="button"
              aria-label="Move forward"
              {...bindPad('up')}
              className="w-10 h-10 rounded-xl bg-[#0B1220]/92 active:bg-[#1D4ED8] text-white border border-white/15 flex items-center justify-center touch-none cursor-pointer"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move left"
              {...bindPad('left')}
              className="w-10 h-10 rounded-xl bg-[#0B1220]/92 active:bg-[#1D4ED8] text-white border border-white/15 flex items-center justify-center touch-none cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Move backward"
              {...bindPad('down')}
              className="w-10 h-10 rounded-xl bg-[#0B1220]/92 active:bg-[#1D4ED8] text-white border border-white/15 flex items-center justify-center touch-none cursor-pointer"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Move right"
              {...bindPad('right')}
              className="w-10 h-10 rounded-xl bg-[#0B1220]/92 active:bg-[#1D4ED8] text-white border border-white/15 flex items-center justify-center touch-none cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              actionsRef.current.triggerJump();
            }}
            className="pointer-events-auto min-h-[48px] px-4 rounded-2xl bg-[#1D4ED8] active:bg-[#1E40AF] text-white font-display text-xs sm:text-sm font-bold border border-white/20 shadow-lg touch-none cursor-pointer"
          >
            JUMP
          </button>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, Zero backdrop-filter) */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 w-[96%] max-w-[780px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setHudOpen((o) => !o)}
          className="mb-1 px-3 py-0.5 rounded-t-lg bg-[#0B1220]/92 text-[11px] font-mono text-slate-300 hover:text-white border border-b-0 border-white/15 inline-flex items-center gap-1 cursor-pointer"
        >
          {hudOpen ? 'Hide Dock' : 'Show Dock'}
          <ChevronDown
            className={`w-3 h-3 transition-transform ${hudOpen ? '' : 'rotate-180'}`}
            aria-hidden="true"
          />
        </button>

        {hudOpen && (
          <div className="w-full rounded-xl bg-[#0B1220]/95 text-white border border-white/15 px-2.5 py-2 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            {/* Mode + Walk Pad + Wave */}
            <div className="flex items-center gap-1.5 shrink-0">
              {mode === 'sim' ? (
                <>
                  <button
                    type="button"
                    onClick={() => actionsRef.current.startGame()}
                    className="min-h-[36px] px-3 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                    3D Game
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWalkPad((v) => !v)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                      showWalkPad
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                    Walk Pad
                  </button>
                  <button
                    type="button"
                    onClick={() => actionsRef.current.triggerWave()}
                    aria-label="Make character wave"
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Hand className="w-3.5 h-3.5 text-[#93C5FD]" aria-hidden="true" />
                    Wave
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => actionsRef.current.startGame()}
                    className="min-h-[36px] px-3 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Restart
                  </button>
                  <button
                    type="button"
                    onClick={() => actionsRef.current.exitGame()}
                    className="min-h-[36px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Exit Game
                  </button>
                </>
              )}
            </div>

            {/* All 6 Endpoint Quick-Walk Buttons */}
            {mode === 'sim' ? (
              <div className="flex items-center gap-1 shrink-0">
                {PILLARS_3D.map((pillar, idx) => (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => actionsRef.current.walkToStation(idx)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activeStationIdx === idx
                        ? 'bg-white text-[#0B1220] font-semibold'
                        : 'bg-white/10 hover:bg-white/20 text-slate-200'
                    }`}
                  >
                    {pillar.shortLabel}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-300 whitespace-nowrap inline-flex items-center gap-1.5 pr-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                WASD / Touch Pad + Jump over red drones
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
