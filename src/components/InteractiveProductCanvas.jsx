/**
 * InteractiveProductCanvas.js
 * ---------------------------------------------------------------------------
 * A fully self-contained React-Three-Fiber canvas for the Green Home India
 * e-commerce storefront.  Drop it anywhere as:
 *
 *   <InteractiveProductCanvas />            — fills its parent container
 *   <InteractiveProductCanvas dark />       — forces dark (hero) palette
 *   <InteractiveProductCanvas height={480} /> — explicit px height
 *   <InteractiveProductCanvas interactive /> — enables drag-to-orbit
 *
 * Design tokens (extracted from src/index.css + tailwind config):
 *
 *   brand-700  #15803d   ← primary mesh material
 *   brand-900  #14532d   ← deep / inner geometry
 *   lime-300   #bef264   ← emissive accent glow
 *   slate-950  #020617   ← fog + dark background
 *   white      rgba(255,255,255,0.1) ← specular rim
 *   body-bg    #f7fbf6 → #eef6ef    ← light mode gradient
 *
 * Dependencies (installed in this project):
 *   three  @react-three/fiber@8  @react-three/drei@9
 * ---------------------------------------------------------------------------
 */

import { Suspense, useRef, useMemo, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  MeshDistortMaterial,
  MeshWobbleMaterial,
  OrbitControls,
  Stars,
  useDetectGPU,
} from "@react-three/drei";
import * as THREE from "three";

// ---------------------------------------------------------------------------
// Design tokens — mirrors src/index.css exactly
// ---------------------------------------------------------------------------
const TOKEN = {
  brand700:   "#15803d",
  brand900:   "#14532d",
  lime300:    "#bef264",
  lime400:    "#a3e635",
  slate950:   "#020617",
  slate800:   "#1e293b",
  bodyBgFrom: "#f7fbf6",
  bodyBgTo:   "#eef6ef",
};

// Pre-compute THREE.Color instances once — avoids per-frame allocations
const C = {
  brand700: new THREE.Color(TOKEN.brand700),
  brand900: new THREE.Color(TOKEN.brand900),
  lime300:  new THREE.Color(TOKEN.lime300),
  lime400:  new THREE.Color(TOKEN.lime400),
  slate950: new THREE.Color(TOKEN.slate950),
  slate800: new THREE.Color(TOKEN.slate800),
  white:    new THREE.Color("#ffffff"),
};

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

/** Deterministic pseudo-random — consistent positions across renders / SSR */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// ---------------------------------------------------------------------------
// HeroOrb — central icosahedron with distort material + glow shell
// ---------------------------------------------------------------------------
function HeroOrb({ dark }) {
  const meshRef = useRef(null);
  const glowRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.18;
      meshRef.current.rotation.y = t * 0.27;
      meshRef.current.rotation.z = t * 0.09;
    }
    if (glowRef.current) {
      const pulse = 1 + Math.sin(t * 1.4) * 0.04;
      glowRef.current.scale.setScalar(pulse);
      glowRef.current.material.opacity = dark
        ? lerp(0.08, 0.14, (Math.sin(t * 1.4) + 1) / 2)
        : lerp(0.12, 0.20, (Math.sin(t * 1.4) + 1) / 2);
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.5}>
      {/* Outer glow shell — back side only */}
      <mesh ref={glowRef} scale={1.45}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color={C.lime300}
          transparent
          opacity={0.12}
          depthWrite={false}
          side={THREE.BackSide}
          emissive={C.lime300}
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Main distorted icosahedron — brand-700 base */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial
          color={dark ? C.brand900 : C.brand700}
          emissive={C.brand700}
          emissiveIntensity={dark ? 0.55 : 0.30}
          distort={0.38}
          speed={2.2}
          roughness={0.18}
          metalness={0.72}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* Inner dense core — lime-300 emissive */}
      <mesh scale={0.52}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={C.lime300}
          emissive={C.lime400}
          emissiveIntensity={1.6}
          roughness={0.05}
          metalness={0.9}
        />
      </mesh>
    </Float>
  );
}

// ---------------------------------------------------------------------------
// OrbitalRing — CatmullRom tube ring with a leading accent particle
// ---------------------------------------------------------------------------
function OrbitalRing({ radius, speed, tilt, color, dark }) {
  const groupRef    = useRef(null);
  const particleRef = useRef(null);

  const ringCurve = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  }, [radius]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) groupRef.current.rotation.z = t * speed;
    if (particleRef.current) {
      const a = t * speed * 2.1;
      particleRef.current.position.x = Math.cos(a) * radius;
      particleRef.current.position.y = Math.sin(a) * radius;
      particleRef.current.material.emissiveIntensity =
        1.2 + Math.sin(t * 3) * 0.4;
    }
  });

  return (
    <group ref={groupRef} rotation={[tilt, 0, 0]}>
      <mesh>
        <tubeGeometry args={[ringCurve, 128, 0.015, 8, true]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={dark ? 1.1 : 0.75}
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={dark ? 0.65 : 0.50}
        />
      </mesh>

      {/* Orbiting accent particle */}
      <mesh ref={particleRef}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial
          color={C.white}
          emissive={C.lime300}
          emissiveIntensity={1.6}
          roughness={0}
          metalness={1}
        />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// SatelliteMesh — floating geometry with individual auto-rotation + wobble
// ---------------------------------------------------------------------------
function SatelliteMesh({ position, geometry, speed, amplitude, dark, index }) {
  const meshRef = useRef(null);
  const rand    = useMemo(() => seededRandom(index * 31 + 7), [index]);
  const phaseX  = useMemo(() => rand() * Math.PI * 2, [rand]);
  const phaseY  = useMemo(() => rand() * Math.PI * 2, [rand]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!meshRef.current) return;
    meshRef.current.rotation.x = t * speed * 0.8 + phaseX;
    meshRef.current.rotation.y = t * speed       + phaseY;
    meshRef.current.position.y =
      position[1] + Math.sin(t * speed * 0.6 + phaseX) * amplitude;
  });

  const isAccent  = index % 3 === 0;
  const matColor  = isAccent ? C.lime300 : dark ? C.brand900 : C.brand700;
  const emissColor = isAccent ? C.lime400 : C.brand700;

  return (
    <Float speed={speed * 0.9} floatIntensity={amplitude * 0.7}>
      <mesh ref={meshRef} position={position} castShadow>
        {geometry}
        <MeshWobbleMaterial
          color={matColor}
          emissive={emissColor}
          emissiveIntensity={isAccent ? 0.9 : 0.4}
          factor={0.22}
          speed={1.4}
          roughness={0.2}
          metalness={0.8}
          transparent
          opacity={0.88}
        />
      </mesh>
    </Float>
  );
}

// ---------------------------------------------------------------------------
// ParticleField — vertex-coloured point cloud slowly rotating
// ---------------------------------------------------------------------------
function ParticleField({ count, dark }) {
  const pts = useRef(null);

  const [positions, colors] = useMemo(() => {
    const rand = seededRandom(42);
    const pos  = new Float32Array(count * 3);
    const col  = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi   = Math.acos(2 * rand() - 1);
      const r     = 3.5 + rand() * 2.5;

      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const mix = rand();
      const c   = mix < 0.25
        ? C.lime300.clone()
        : mix < 0.6
          ? C.brand700.clone()
          : C.white.clone();

      col[i * 3]     = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return [pos, col];
  }, [count]);

  useFrame(({ clock }) => {
    if (!pts.current) return;
    pts.current.rotation.y = clock.getElapsedTime() * 0.04;
    pts.current.rotation.x = clock.getElapsedTime() * 0.012;
  });

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]}    />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        vertexColors
        transparent
        opacity={dark ? 0.75 : 0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// ---------------------------------------------------------------------------
// GridPlane — ground reference grid with brand palette
// ---------------------------------------------------------------------------
function GridPlane({ dark }) {
  return (
    <gridHelper
      args={[
        18, 24,
        dark ? TOKEN.brand700 : "#bbf7d0",
        dark ? TOKEN.brand900 : "#dcfce7",
      ]}
      position={[0, -2.8, 0]}
    />
  );
}

// ---------------------------------------------------------------------------
// LightRig — orbiting key light + lime rim + slate back fill
// ---------------------------------------------------------------------------
function LightRig({ dark }) {
  const keyRef = useRef(null);

  useFrame(({ clock }) => {
    if (!keyRef.current) return;
    const t = clock.getElapsedTime();
    keyRef.current.position.x = Math.sin(t * 0.22) * 5;
    keyRef.current.position.z = Math.cos(t * 0.22) * 5;
    keyRef.current.intensity  = dark
      ? lerp(2.8, 3.8, (Math.sin(t * 0.5) + 1) / 2)
      : lerp(2.2, 3.0, (Math.sin(t * 0.5) + 1) / 2);
  });

  return (
    <>
      {/* Ambient — soft scene fill */}
      <ambientLight intensity={dark ? 0.35 : 0.65} color={dark ? "#0f2d1e" : "#ecfdf5"} />

      {/* Key — orbiting brand-green point light */}
      <pointLight
        ref={keyRef}
        color={TOKEN.brand700}
        intensity={3.2}
        position={[4, 4, 4]}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.001}
      />

      {/* Rim — lime-300 from below-right */}
      <pointLight
        color={TOKEN.lime300}
        intensity={dark ? 2.6 : 1.4}
        position={[-3, -2, 3]}
        distance={9}
        decay={2}
      />

      {/* Back fill — deep slate / mint */}
      <pointLight
        color={dark ? TOKEN.slate800 : "#bbf7d0"}
        intensity={dark ? 1.2 : 0.8}
        position={[0, -3, -5]}
        distance={10}
        decay={2}
      />

      {/* Directional sun */}
      <directionalLight
        color={dark ? "#86efac" : "#ffffff"}
        intensity={dark ? 1.8 : 2.4}
        position={[5, 8, 3]}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// ResponsiveCamera — adapts FOV to viewport width each frame
// ---------------------------------------------------------------------------
function ResponsiveCamera() {
  const { camera, size } = useThree();

  useFrame(() => {
    const target =
      size.width < 480 ? 70 :
      size.width < 768 ? 60 : 52;
    if (Math.abs(camera.fov - target) > 0.1) {
      camera.fov = lerp(camera.fov, target, 0.05);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

// ---------------------------------------------------------------------------
// Scene — assembles all sub-components
// ---------------------------------------------------------------------------
function Scene({ dark, interactive, lowEnd }) {
  // Stable geometry elements
  const geometries = useMemo(
    () => [
      <octahedronGeometry  key="oct" args={[0.24, 0]}           />,
      <tetrahedronGeometry key="tet" args={[0.28, 0]}           />,
      <boxGeometry         key="box" args={[0.28, 0.28, 0.28]}  />,
      <torusGeometry       key="tor" args={[0.18, 0.065, 12, 36]}/>,
      <icosahedronGeometry key="ico" args={[0.22, 0]}           />,
      <dodecahedronGeometry key="dod" args={[0.2,  0]}          />,
    ],
    []
  );

  const satellites = useMemo(() => {
    const rand = seededRandom(99);
    return Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2 + rand() * 0.5;
      const r     = 1.8 + rand() * 0.6;
      return {
        position: [
          Math.cos(angle) * r,
          (rand() - 0.5) * 1.4,
          Math.sin(angle) * r,
        ],
        speed:     0.35 + rand() * 0.55,
        amplitude: 0.10 + rand() * 0.18,
        geometry:  geometries[i % geometries.length],
      };
    });
  }, [geometries]);

  return (
    <>
      <ResponsiveCamera />
      <LightRig dark={dark} />

      {dark && <Stars radius={12} depth={6} count={350} factor={3.5} saturation={0.4} fade speed={0.6} />}

      <ParticleField count={lowEnd ? 120 : dark ? 260 : 180} dark={dark} />
      <GridPlane dark={dark} />
      <HeroOrb dark={dark} />

      {/* Three orbital rings at different radii, speeds, and tilts */}
      <OrbitalRing radius={1.62} speed={0.38}  tilt={Math.PI / 6}   color={C.brand700} dark={dark} />
      <OrbitalRing radius={2.05} speed={-0.24} tilt={Math.PI / 3}   color={C.lime300}  dark={dark} />
      <OrbitalRing radius={2.44} speed={0.16}  tilt={Math.PI / 1.8} color={C.brand900} dark={dark} />

      {/* Floating satellite meshes */}
      {satellites.map((sat, i) => (
        <SatelliteMesh
          key={i}
          index={i}
          position={sat.position}
          geometry={sat.geometry}
          speed={sat.speed}
          amplitude={sat.amplitude}
          dark={dark}
        />
      ))}

      {/* PBR environment map — night for dark mode, forest for light */}
      <Environment preset={dark ? "night" : "forest"} background={false} />

      {/* Optional drag-to-orbit */}
      {interactive && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.6}
          dampingFactor={0.07}
          enableDamping
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * InteractiveProductCanvas
 *
 * @param {object}  props
 * @param {boolean} [props.dark=false]        Force dark (hero-section) palette
 * @param {number}  [props.height=480]        Canvas height in px
 * @param {boolean} [props.interactive=false] Allow user drag-to-orbit
 * @param {string}  [props.className]         Extra CSS class on wrapper div
 * @param {object}  [props.style]             Extra inline styles on wrapper div
 */
export default function InteractiveProductCanvas({
  dark        = false,
  height      = 480,
  interactive = false,
  className   = "",
  style       = {},
}) {
  const gpu    = useDetectGPU();
  const lowEnd = gpu && gpu.tier < 2;

  const bgStyle = dark
    ? { background: `linear-gradient(135deg, ${TOKEN.slate950} 0%, #071b12 60%, ${TOKEN.brand900} 100%)` }
    : { background: `radial-gradient(circle at 30% 30%, #ecfdf5 0%, ${TOKEN.bodyBgFrom} 38%, ${TOKEN.bodyBgTo} 100%)` };

  const handleCreated = useCallback(({ gl }) => {
    gl.setClearAlpha(0);
    gl.toneMapping         = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = dark ? 1.1 : 1.35;
    gl.shadowMap.enabled   = !lowEnd;
    gl.shadowMap.type      = THREE.PCFSoftShadowMap;
  }, [dark, lowEnd]);

  return (
    <div
      className={className}
      style={{
        position:     "relative",
        width:        "100%",
        height,
        borderRadius: "inherit",
        overflow:     "hidden",
        ...bgStyle,
        ...style,
      }}
      role="img"
      aria-label="Interactive 3D product display — Green Home India"
    >
      <Canvas
        dpr={[1, lowEnd ? 1.5 : 2]}
        camera={{ position: [0, 0, 5.5], fov: 55, near: 0.1, far: 60 }}
        shadows={!lowEnd}
        gl={{ antialias: !lowEnd, alpha: true }}
        onCreated={handleCreated}
        style={{ width: "100%", height: "100%" }}
        frameloop="always"
      >
        <Suspense fallback={null}>
          <Scene dark={dark} interactive={interactive} lowEnd={lowEnd} />
        </Suspense>
      </Canvas>

      {/* Vignette overlay — softly blends canvas edges into page background */}
      <div
        aria-hidden="true"
        style={{
          position:     "absolute",
          inset:        0,
          pointerEvents:"none",
          background:   dark
            ? "radial-gradient(ellipse at center, transparent 55%, rgba(2,6,23,0.55) 100%)"
            : "radial-gradient(ellipse at center, transparent 55%, rgba(238,246,239,0.6) 100%)",
        }}
      />
    </div>
  );
}