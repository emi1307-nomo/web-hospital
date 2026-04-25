"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ParticleSystem } from "./ParticleSystem";
import { motion } from "@/lib/motion";

function Scene({ count }: { count: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      target.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.current.y = (e.clientY / window.innerHeight - 0.5) * 1;
    };
    window.addEventListener("mousemove", handle);
    return () => window.removeEventListener("mousemove", handle);
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y +=
      (target.current.x * 0.35 - groupRef.current.rotation.y) * 0.06;
    groupRef.current.rotation.x +=
      (target.current.y * 0.25 - groupRef.current.rotation.x) * 0.06;
  });

  return (
    <group ref={groupRef}>
      <ParticleSystem count={count} />
    </group>
  );
}

function CameraRig() {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.z += (motion.cameraZ - camera.position.z) * 0.06;
    camera.position.y += (motion.cameraY - camera.position.y) * 0.06;
    camera.lookAt(0, motion.cameraY * 0.4, 0);
  });
  return null;
}

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return mobile;
}

export function Experience() {
  const isMobile = useIsMobile();
  const particleCount = isMobile ? 800 : 3000;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        dpr={[1, isMobile ? 1.5 : 2]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#000000"]} />
        <Suspense fallback={null}>
          <Scene count={particleCount} />
          <CameraRig />
          {!isMobile && (
            <EffectComposer>
              <Bloom
                intensity={1.6}
                luminanceThreshold={0.1}
                luminanceSmoothing={0.4}
                mipmapBlur
              />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
