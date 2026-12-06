import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Layers, Mountain, Sun, Moon } from 'lucide-react';
import { TERRAIN_LANDMARKS, TerrainLandmark, PageId } from '../data/svanetiContent';
import { PageFooterNav } from './PageFooterNav';

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * (noise2D(x * freq, y * freq) * 2 - 1);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function ridgeNoise(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise2D(x * freq, y * freq) * 2 - 1);
    value += amp * n * n;
    freq *= 2.1;
    amp *= 0.48;
  }
  return value;
}

function riverCenterZ(x: number): number {
  return 2.1 + Math.sin(x * 0.24) * 1.4 + Math.cos(x * 0.11) * 0.7;
}

function getTerrainHeight(x: number, z: number): number {
  // Base Greater Caucasus ridge in the north (negative z) & Svaneti range in the south
  const northRidge = Math.exp(-Math.pow((z + 5.2) / 5.4, 2)) * 2.4;
  const southRidge = Math.exp(-Math.pow((z - 8.5) / 4.8, 2)) * 1.5;

  // Shkhara massif (5,193m)
  const dShkhara = Math.hypot((x - 5.5) * 0.85, (z + 4.5) * 1.05);
  const shkhara = 4.35 * Math.exp(-(dShkhara * dShkhara) / 9.5);

  // Ushba twin spires (4,710m)
  const dUshbaLeft = Math.hypot((x + 6.5) * 1.25, (z + 3.6) * 1.25);
  const dUshbaRight = Math.hypot((x + 5.1) * 1.25, (z + 3.4) * 1.25);
  const ushba =
    3.95 * Math.exp(-(dUshbaLeft * dUshbaLeft) / 2.6) +
    3.75 * Math.exp(-(dUshbaRight * dUshbaRight) / 2.4);

  // Tetnuldi dome (4,858m)
  const dTetnuldi = Math.hypot(x - 0.5, z + 5.5);
  const tetnuldi = 3.8 * Math.exp(-(dTetnuldi * dTetnuldi) / 6.2);

  // Sculpted ridges & geological strata
  const ridges = ridgeNoise(x * 0.14 + 4.2, z * 0.14 - 2.1, 4) * 1.75;
  const detail = fbm(x * 0.32, z * 0.32, 4) * 0.45;

  let h = 0.75 + northRidge + southRidge + shkhara + ushba + tetnuldi + ridges + detail;

  // Carve Enguri river gorge through the valley
  const rz = riverCenterZ(x);
  const distRiver = Math.abs(z - rz);
  const gorgeCarve = Math.exp(-(distRiver * distRiver) / 3.4) * 2.15;
  h -= gorgeCarve;

  // Taper edges naturally into misty valley borders
  const radialFade = Math.max(0, 1 - Math.pow(Math.hypot(x / 24, z / 18), 3.2) * 0.65);
  h *= radialFade;

  return Math.max(0.18, h);
}

function createSvanTower(
  stoneMat: THREE.Material,
  crownMat: THREE.Material,
  roofMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  // 1. Stone foundation plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.46), stoneMat);
  base.position.y = 0.11;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 2. Tapered defensive stone shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.27, 1.08, 4), stoneMat);
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 0.74;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // 3. Overhanging defensive machicolation gallery (crown)
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.35), crownMat);
  crown.position.y = 1.32;
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  // 4. Pitched slate roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.52;
  roof.castShadow = true;
  group.add(roof);

  return group;
}

const _vecTargetCam = new THREE.Vector3();
const _vecTargetLook = new THREE.Vector3();

interface SvanetiTerrain3DProps {
  onNavigate?: (page: PageId) => void;
}

export function SvanetiTerrain3D({ onNavigate }: SvanetiTerrain3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>('overview');
  const [showContours, setShowContours] = useState<boolean>(true);
  const [lightingMode, setLightingMode] = useState<'golden' | 'twilight'>('golden');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);

  const controlsStateRef = useRef<{
    targetCam: [number, number, number];
    targetLook: [number, number, number];
    transitioning: boolean;
    showContours: boolean;
    lightingMode: 'golden' | 'twilight';
    onSelectLandmark: (id: string) => void;
    requestRender: () => void;
  }>({
    targetCam: TERRAIN_LANDMARKS[0].cameraPos,
    targetLook: TERRAIN_LANDMARKS[0].targetPos,
    transitioning: false,
    showContours: true,
    lightingMode: 'golden',
    onSelectLandmark: (id: string) => setSelectedId(id),
    requestRender: () => {},
  });

  const activeLandmark: TerrainLandmark =
    TERRAIN_LANDMARKS.find((l) => l.id === selectedId) ?? TERRAIN_LANDMARKS[0];

  const handleSelectLandmark = (landmark: TerrainLandmark) => {
    setSelectedId(landmark.id);
    controlsStateRef.current.targetCam = landmark.cameraPos;
    controlsStateRef.current.targetLook = landmark.targetPos;
    controlsStateRef.current.transitioning = true;
    controlsStateRef.current.requestRender();
  };

  useEffect(() => {
    controlsStateRef.current.showContours = showContours;
    controlsStateRef.current.requestRender();
  }, [showContours]);

  useEffect(() => {
    controlsStateRef.current.lightingMode = lightingMode;
    controlsStateRef.current.requestRender();
  }, [lightingMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL via GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 620;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const goldenSky = new THREE.Color('#0c141e');
    const twilightSky = new THREE.Color('#070b14');
    scene.background = goldenSky.clone();
    scene.fog = new THREE.FogExp2('#0c141e', 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 160);
    camera.position.set(...TERRAIN_LANDMARKS[0].cameraPos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...TERRAIN_LANDMARKS[0].targetPos);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 36;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minPolarAngle = 0.2;
    controls.enablePan = true;

    controls.addEventListener('start', () => {
      controlsStateRef.current.transitioning = false;
    });

    // 3-Point Studio + Alpine Atmosphere Lighting
    const hemiLight = new THREE.HemisphereLight('#9ec5e8', '#1f262e', 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffd7a3', 2.15);
    keyLight.position.set(16, 22, 14);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 65;
    const d = 18;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7bb3e0', 0.85);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    // Terrain Geometry (high-density displaced Svaneti relief)
    const sizeX = 34;
    const sizeZ = 24;
    const segX = 128;
    const segZ = 96;
    const terrainGeo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, getTerrainHeight(x, z));
    }
    terrainGeo.computeVertexNormals();

    // Vertex color classification by elevation & slope (snow, granite, alpine meadow, river slate)
    const normalAttr = terrainGeo.attributes.normal;
    const colors = new Float32Array(posAttr.count * 3);
    const colRiver = new THREE.Color('#202b33');
    const colForest = new THREE.Color('#273e2d');
    const colMeadow = new THREE.Color('#475c3a');
    const colGranite = new THREE.Color('#4a5059');
    const colSnow = new THREE.Color('#e9eef5');
    const tmpColor = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const ny = normalAttr.getY(i); // steepness: 1 = flat, < 0.7 = steep cliff

      if (y < 0.72) {
        tmpColor.copy(colRiver).lerp(colForest, Math.max(0, (y - 0.35) / 0.37));
      } else if (y < 1.85) {
        tmpColor.copy(colForest).lerp(colMeadow, (y - 0.72) / 1.13);
      } else if (y < 3.0) {
        tmpColor.copy(colMeadow).lerp(colGranite, (y - 1.85) / 1.15);
      } else {
        const snowFactor = THREE.MathUtils.clamp((y - 2.9) / 1.1, 0, 1) * (ny > 0.64 ? 1 : 0.25);
        tmpColor.copy(colGranite).lerp(colSnow, snowFactor);
      }

      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.05,
      flatShading: false,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = true;
    scene.add(terrainMesh);

    // Topographic contour wireframe overlay (offset to prevent Z-fighting)
    const contourMat = new THREE.MeshBasicMaterial({
      color: '#d49b54',
      wireframe: true,
      transparent: true,
      opacity: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const contourMesh = new THREE.Mesh(terrainGeo, contourMat);
    contourMesh.position.y = 0.025;
    scene.add(contourMesh);

    // Outer mountain horizon skirt so terrain never looks like a floating rectangular slab
    const skirtGeo = new THREE.RingGeometry(19, 68, 64, 1);
    skirtGeo.rotateX(-Math.PI / 2);
    const skirtMat = new THREE.MeshStandardMaterial({
      color: '#0d141d',
      roughness: 0.95,
      metalness: 0.02,
    });
    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    skirtMesh.position.y = 0.14;
    scene.add(skirtMesh);

    // Enguri River ribbon along valley floor
    const riverPoints: THREE.Vector3[] = [];
    for (let x = -15.5; x <= 15.5; x += 0.6) {
      const z = riverCenterZ(x);
      riverPoints.push(new THREE.Vector3(x, 0.34, z));
    }
    const riverCurve = new THREE.CatmullRomCurve3(riverPoints);
    const riverGeo = new THREE.TubeGeometry(riverCurve, 80, 0.24, 6, false);
    riverGeo.scale(1, 0.18, 1);
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: '#2b8a9c',
      emissive: '#0c333d',
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.position.y = 0.28;
    scene.add(riverMesh);

    // Composite Svan Towers placed in Ushguli & Mestia basins
    const towerStoneMat = new THREE.MeshStandardMaterial({
      color: '#8a8275',
      roughness: 0.9,
      metalness: 0.04,
    });
    const towerCrownMat = new THREE.MeshStandardMaterial({
      color: '#736c61',
      roughness: 0.78,
      metalness: 0.08,
    });
    const towerRoofMat = new THREE.MeshStandardMaterial({
      color: '#343b45',
      roughness: 0.55,
      metalness: 0.15,
    });

    const towerCoords: Array<[number, number, number]> = [
      [2.1, 1.8, 0.85],
      [2.65, 2.05, 0.75],
      [1.7, 2.35, 0.8],
      [-2.8, 1.35, 0.82],
      [-3.4, 1.65, 0.72],
      [-2.3, 0.9, 0.78],
    ];
    const towersGroup = new THREE.Group();
    towerCoords.forEach(([tx, tz, sc]) => {
      const tower = createSvanTower(towerStoneMat, towerCrownMat, towerRoofMat);
      const ty = getTerrainHeight(tx, tz) - 0.03;
      tower.position.set(tx, ty, tz);
      tower.scale.setScalar(sc);
      tower.rotation.y = hash2D(tx, tz) * Math.PI * 0.5;
      towersGroup.add(tower);
    });
    scene.add(towersGroup);

    // Instanced Alpine Pine Forest along mid-elevation slopes
    const treeCount = 135;
    const treeGeo = new THREE.ConeGeometry(0.14, 0.52, 5);
    treeGeo.translate(0, 0.26, 0);
    const treeMat = new THREE.MeshStandardMaterial({
      color: '#2c4a35',
      roughness: 0.85,
      metalness: 0.02,
    });
    const pineInstances = new THREE.InstancedMesh(treeGeo, treeMat, treeCount);
    pineInstances.castShadow = !isSoftwareGl;
    pineInstances.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const tintColor = new THREE.Color();
    let placed = 0;
    let attempt = 0;
    while (placed < treeCount && attempt < 900) {
      attempt++;
      const rx = (hash2D(attempt * 1.3, 7.1) - 0.5) * 28;
      const rz = (hash2D(3.7, attempt * 1.9) - 0.5) * 19;
      const distRiv = Math.abs(rz - riverCenterZ(rx));
      const ry = getTerrainHeight(rx, rz);
      if (ry > 0.78 && ry < 2.15 && distRiv > 0.9) {
        dummy.position.set(rx, ry - 0.03, rz);
        const s = 0.82 + hash2D(rx, rz) * 0.36;
        dummy.scale.set(s, s * (0.9 + hash2D(rz, rx) * 0.3), s);
        dummy.rotation.y = hash2D(attempt, rx) * Math.PI * 2;
        dummy.updateMatrix();
        pineInstances.setMatrixAt(placed, dummy.matrix);
        tintColor.setHSL(0.37 + (hash2D(rx, attempt) - 0.5) * 0.04, 0.28, 0.2 + hash2D(attempt, rz) * 0.07);
        pineInstances.setColorAt(placed, tintColor);
        placed++;
      }
    }
    pineInstances.count = placed;
    pineInstances.instanceMatrix.needsUpdate = true;
    if (pineInstances.instanceColor) pineInstances.instanceColor.needsUpdate = true;
    pineInstances.computeBoundingSphere();
    scene.add(pineInstances);

    // Interactive 3D Landmark Beacons (on layer 1 for fast raycasting)
    const beaconMeshes: THREE.Mesh[] = [];
    const beaconGroup = new THREE.Group();
    const beaconGeo = new THREE.OctahedronGeometry(0.24, 0);
    const stemGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6);

    TERRAIN_LANDMARKS.filter((l) => l.id !== 'overview').forEach((lm) => {
      const [lx, , lz] = lm.targetPos;
      const groundY = getTerrainHeight(lx, lz);
      const pin = new THREE.Group();
      pin.position.set(lx, groundY, lz);

      const stemMat = new THREE.MeshBasicMaterial({
        color: '#d49b54',
        transparent: true,
        opacity: 0.65,
      });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.y = 0.55;
      pin.add(stem);

      const headMat = new THREE.MeshStandardMaterial({
        color: '#f0b86e',
        emissive: '#d49b54',
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.75,
      });
      const head = new THREE.Mesh(beaconGeo, headMat);
      head.position.y = 1.25;
      head.layers.enable(1);
      head.userData.landmark = lm;
      pin.add(head);
      beaconMeshes.push(head);

      beaconGroup.add(pin);
    });
    scene.add(beaconGroup);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster for clicking 3D beacons
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(beaconMeshes, false);
      if (hits.length > 0) {
        const lm = hits[0].object.userData.landmark as TerrainLandmark | undefined;
        if (lm) {
          controlsStateRef.current.targetCam = lm.cameraPos;
          controlsStateRef.current.targetLook = lm.targetPos;
          controlsStateRef.current.transitioning = true;
          controlsStateRef.current.onSelectLandmark(lm.id);
          requestRender();
        }
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);

    // Coalesced On-Demand Rendering Loop + Software-WebGL Pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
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

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        contourMesh.visible = controlsStateRef.current.showContours;

        const isTwilight = controlsStateRef.current.lightingMode === 'twilight';
        const targetBg = isTwilight ? twilightSky : goldenSky;
        (scene.background as THREE.Color).copy(targetBg);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(targetBg);
        }
        keyLight.color.set(isTwilight ? '#88b4e8' : '#ffd7a3');
        keyLight.intensity = isTwilight ? 1.4 : 2.15;
        hemiLight.intensity = isTwilight ? 0.52 : 0.72;

        let needsMore = false;

        if (controlsStateRef.current.transitioning) {
          _vecTargetCam.set(...controlsStateRef.current.targetCam);
          _vecTargetLook.set(...controlsStateRef.current.targetLook);

          camera.position.x = THREE.MathUtils.damp(camera.position.x, _vecTargetCam.x, 4.8, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _vecTargetCam.y, 4.8, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _vecTargetCam.z, 4.8, delta);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _vecTargetLook.x, 5.2, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _vecTargetLook.y, 5.2, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _vecTargetLook.z, 5.2, delta);

          const distCam = camera.position.distanceTo(_vecTargetCam);
          const distLook = controls.target.distanceTo(_vecTargetLook);
          if (distCam < 0.05 && distLook < 0.05) {
            controlsStateRef.current.transitioning = false;
          } else {
            needsMore = true;
          }
        }

        // Spin beacons gently while interacting or transitioning
        beaconMeshes.forEach((b, idx) => {
          b.rotation.y += delta * 0.9 + idx * 0.002;
        });

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    controlsStateRef.current.requestRender = requestRender;
    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();

      terrainGeo.dispose();
      terrainMat.dispose();
      contourMat.dispose();
      skirtGeo.dispose();
      skirtMat.dispose();
      riverGeo.dispose();
      riverMat.dispose();
      towerStoneMat.dispose();
      towerCrownMat.dispose();
      towerRoofMat.dispose();
      treeGeo.dispose();
      treeMat.dispose();
      beaconGeo.dispose();
      stemGeo.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <section id="terrain-3d" className="relative pt-4 pb-16 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl bg-[#0b1119]/62 backdrop-blur-2xl border border-white/14 p-5 sm:p-8 mb-6 shadow-xl flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono tracking-wider text-[#d49b54] mb-2">
              ინტერაქტიული 3D რელიეფი · WEBGL TOPOGRAPHY
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#f4f1ea] text-balance">
              სვანეთის ოროგრაფიული მოდელი 3D სივრცეში
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#cbd5e1] max-w-md leading-relaxed">
            გამოიყენეთ მაუსი ან შეხება რელიეფის მოსატრიალებლად, მასშტაბირებისთვის და მწვერვალების
            დასათვალიერებლად. დააწკაპუნეთ ოქროსფერ ნიშნულებზე კამერის გადასაყვანად.
          </p>
        </div>

        {/* 3D Viewport Container — Isolated WebGL canvas with zero backdrop-blur overlays */}
        <div className="relative w-full h-[440px] sm:h-[540px] lg:h-[620px] rounded-2xl overflow-hidden border border-white/14 bg-[#0c141e] shadow-2xl">
          {webglError ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#0c141e]">
              <Mountain className="w-12 h-12 text-[#d49b54] mb-4" />
              <p className="font-display text-xl text-[#f4f1ea] mb-2">
                3D რელიეფის ჩატვირთვა ვერ მოხერხდა
              </p>
              <p className="text-sm text-[#9caab8] max-w-md">
                თქვენს ბრაუზერში WebGL დროებით მიუწვდომელია. სცადეთ გვერდის განახლება.
              </p>
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Top-Left Compact Telemetry Info Card (solid/alpha dark surface, zero backdrop-blur) */}
          <div className="pointer-events-auto absolute top-3 left-3 sm:top-4 sm:left-4 max-w-[calc(100%-1.5rem)] sm:max-w-sm rounded-xl bg-[#0b1119]/92 border border-white/12 p-3 sm:p-4">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono text-[#d49b54] tabular-nums mb-1">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>{activeLandmark.elevation}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeLandmark.coords}</span>
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#f4f1ea] sm:mb-1">
              {activeLandmark.name}
            </h2>
            <p className="hidden sm:block text-xs sm:text-sm text-[#b8c4d0] leading-relaxed">
              {activeLandmark.summary}
            </p>
          </div>

          {/* Unified Collapsible Bottom Control Dock */}
          <div className="pointer-events-auto absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-[920px] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#0b1119]/95 border border-b-0 border-white/15 text-xs font-medium text-[#cfd8e3] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>მართვის პანელი</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>პანელის დამალვა</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="w-full rounded-xl bg-[#0b1119]/95 border border-white/15 p-2 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xl">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
                  {TERRAIN_LANDMARKS.map((lm) => {
                    const active = lm.id === selectedId;
                    return (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => handleSelectLandmark(lm)}
                        className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#d49b54] text-[#090d12]'
                            : 'bg-[#141d29] text-[#cbd5e1] hover:bg-[#1d2939] hover:text-white'
                        }`}
                      >
                        {lm.name}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowContours((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showContours
                        ? 'bg-[#1e3142] text-[#7dd3e8] border border-[#3b8296]/50'
                        : 'bg-[#141d29] text-[#9caab8] border border-white/10 hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>იზოჰიფსები</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setLightingMode((m) => (m === 'golden' ? 'twilight' : 'golden'))
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium bg-[#141d29] text-[#e6e1d6] border border-white/10 hover:bg-[#1d2939] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lightingMode === 'golden' ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-[#d49b54]" />
                        <span>მზის შუქი</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-[#7bb3e0]" />
                        <span>ბინდი</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Landmark Description Strip below canvas so 3D viewport stays uncluttered */}
        <div className="sm:hidden mt-4 rounded-xl bg-[#0b1119]/75 backdrop-blur-xl border border-white/12 p-4">
          <p className="text-xs text-[#cbd5e1] leading-relaxed">{activeLandmark.summary}</p>
        </div>

        {onNavigate && <PageFooterNav activePage="terrain-3d" onNavigate={onNavigate} />}
      </div>
    </section>
  );
}
