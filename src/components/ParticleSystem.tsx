"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute vec3 aPosTarget;
  varying vec3 vColor;
  uniform float uProgress;

  void main() {
    vColor = aColor;
    float p = smoothstep(0.0, 1.0, uProgress);
    vec3 pos = mix(position, aPosTarget, p);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * (320.0 / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.0, d);
    alpha = pow(alpha, 1.6);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function generateHelix(count: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const cyan = new THREE.Color("#00FFFF");
  const cyanSoft = new THREE.Color("#66f7ff");

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const strand = i % 2;
    const turns = 6;
    const angle = t * Math.PI * 2 * turns + strand * Math.PI;
    const y = (t - 0.5) * 7;
    const radius = 0.95;

    positions[i * 3 + 0] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    const c = strand === 0 ? cyan : cyanSoft;
    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = 0.04 + Math.random() * 0.06;
  }
  return { positions, colors, sizes };
}

// Smooth piecewise curve for torso radius as function of height (y).
// Anatomical reference: shoulders > chest > waist (narrow) > hips (flare).
function torsoRadius(y: number): number {
  if (y >= 0.78) return 0.50; // shoulder line
  if (y >= 0.55) return 0.42 + (0.50 - 0.42) * ((y - 0.55) / 0.23); // chest top
  if (y >= 0.30) return 0.40; // chest
  if (y >= 0.05) return 0.30 + (0.40 - 0.30) * ((y - 0.05) / 0.25); // taper to waist
  if (y >= -0.10) return 0.30; // waist
  return 0.30 + (0.46 - 0.30) * ((-0.10 - y) / 0.18); // hip flare
}

function generateBody(count: number) {
  const positions = new Float32Array(count * 3);

  // Region weights (sum = 1)
  const REGIONS: { name: string; w: number }[] = [
    { name: "head", w: 0.13 },
    { name: "neck", w: 0.03 },
    { name: "torso", w: 0.32 },
    { name: "armL", w: 0.10 },
    { name: "armR", w: 0.10 },
    { name: "legL", w: 0.16 },
    { name: "legR", w: 0.16 },
  ];
  const cum: number[] = [];
  let acc = 0;
  for (const r of REGIONS) {
    acc += r.w;
    cum.push(acc);
  }

  for (let i = 0; i < count; i++) {
    const r = Math.random();
    let region = "head";
    for (let k = 0; k < cum.length; k++) {
      if (r < cum[k]) {
        region = REGIONS[k].name;
        break;
      }
    }

    // sqrt(rand) gives uniform disk fill with bias toward edges (looks denser at silhouette)
    const fill = Math.sqrt(Math.random());
    const angle = Math.random() * Math.PI * 2;

    let x = 0,
      y = 0,
      z = 0;

    if (region === "head") {
      // Egg-shaped ellipsoid, slightly taller than wide
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      const rx = 0.22,
        ry = 0.28,
        rz = 0.21;
      const f = Math.cbrt(Math.random()); // uniform volume fill
      x = f * Math.cos(phi) * Math.sin(theta) * rx;
      y = 1.18 + f * Math.cos(theta) * ry;
      z = f * Math.sin(phi) * Math.sin(theta) * rz;
    } else if (region === "neck") {
      const yLocal = 0.80 + Math.random() * 0.10;
      const radNeck = 0.10;
      x = fill * Math.cos(angle) * radNeck;
      y = yLocal;
      z = fill * Math.sin(angle) * radNeck * 0.85;
    } else if (region === "torso") {
      const yLocal = -0.28 + Math.random() * 1.10; // -0.28 to 0.82
      const rad = torsoRadius(yLocal);
      x = fill * Math.cos(angle) * rad;
      y = yLocal;
      z = fill * Math.sin(angle) * rad * 0.48; // flatter front-to-back
    } else if (region === "armL" || region === "armR") {
      const sign = region === "armL" ? -1 : 1;
      const t = Math.random(); // 0 shoulder → 1 wrist
      const armRad = 0.14 - t * 0.06; // taper
      // Slight outward arc: shoulder at x=±0.50, wrist at x=±0.66
      const armX = sign * (0.50 + t * 0.16);
      x = armX + fill * Math.cos(angle) * armRad;
      y = 0.72 - t * 1.30; // shoulder y=0.72 → wrist y=-0.58
      z = fill * Math.sin(angle) * armRad;
    } else {
      // legL / legR
      const sign = region === "legL" ? -1 : 1;
      const t = Math.random(); // 0 hip → 1 foot
      const legRad = 0.20 - t * 0.10; // taper hip to ankle
      // Slight outward at knee, then back inward — use cubic
      const legX = sign * (0.16 + t * 0.06);
      x = legX + fill * Math.cos(angle) * legRad;
      y = -0.32 - t * 1.10; // hip y=-0.32 → foot y=-1.42
      z = fill * Math.sin(angle) * legRad;
    }

    positions[i * 3 + 0] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  return positions;
}

type Props = { count: number };

export function ParticleSystem({ count }: Props) {
  const ref = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, colors, sizes, body } = useMemo(() => {
    const helix = generateHelix(count);
    const body = generateBody(count);
    return { ...helix, body };
  }, [count]);

  const uniforms = useMemo(() => ({ uProgress: { value: 0 } }), []);

  useFrame((_, delta) => {
    if (ref.current) {
      const p = motion.morphProgress;
      // Auto-rotate while helix; decay rotation back toward 0 as body forms
      ref.current.rotation.y += 0.22 * (1 - p) * delta;
      ref.current.rotation.y *= 1 - p * 0.06;
    }
    if (matRef.current) {
      const u = matRef.current.uniforms.uProgress;
      u.value += (motion.morphProgress - u.value) * 0.08;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aPosTarget"
          count={body.length / 3}
          array={body}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aColor"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
      />
    </points>
  );
}
