import { useMemo } from "react";
import { woodMaterial, woodDarkMaterial } from "@/materials";
import { SCENE_CONFIG } from "@/config/sceneConfig";

interface Post {
  position: [number, number, number];
  rotation: number;
}

/**
 * Wooden fence around the arena.
 * - Vertical posts spaced every 2.5 m.
 * - Two horizontal rails between posts.
 * - Gap at the +Z side for the gate.
 */
export function Fence() {
  const { size, fenceHeight, fencePostSpacing, gateWidth } = SCENE_CONFIG.arena;

  const posts = useMemo<Post[]>(() => {
    const result: Post[] = [];
    const half = size / 2;
    const steps = Math.round(size / fencePostSpacing);
    const step = size / steps;

    // North & South sides (fixed Z, varying X)
    for (let i = 0; i <= steps; i++) {
      const x = -half + i * step;
      // South side (Z = -half) — full
      result.push({ position: [x, fenceHeight / 2, -half], rotation: 0 });
      // North side (Z = +half) — skip the gate gap
      const inGate = Math.abs(x) < gateWidth / 2;
      if (!inGate) {
        result.push({ position: [x, fenceHeight / 2, half], rotation: 0 });
      }
    }

    // East & West sides (fixed X, varying Z)
    for (let i = 1; i < steps; i++) {
      const z = -half + i * step;
      result.push({ position: [-half, fenceHeight / 2, z], rotation: 0 });
      result.push({ position: [half, fenceHeight / 2, z], rotation: 0 });
    }

    return result;
  }, [size, fenceHeight, fencePostSpacing, gateWidth]);

  const rails = useMemo(() => {
    const half = size / 2;
    const result: { position: [number, number, number]; rotation: number; length: number }[] = [];

    // Two rails per side (heights 0.5 and 1.0)
    for (const y of [fenceHeight * 0.35, fenceHeight * 0.75]) {
      // South rail (Z = -half)
      result.push({ position: [0, y, -half], rotation: 0, length: size });
      // North rail — split into two segments around the gate
      const segment = (size - gateWidth) / 2;
      result.push({
        position: [-(gateWidth / 2 + segment / 2), y, half],
        rotation: 0,
        length: segment,
      });
      result.push({
        position: [gateWidth / 2 + segment / 2, y, half],
        rotation: 0,
        length: segment,
      });
      // East rail (X = +half) — rotated 90deg
      result.push({ position: [half, y, 0], rotation: Math.PI / 2, length: size });
      // West rail (X = -half)
      result.push({ position: [-half, y, 0], rotation: Math.PI / 2, length: size });
    }

    return result;
  }, [size, fenceHeight, gateWidth]);

  return (
    <group>
      {/* Posts */}
      {posts.map((p, i) => (
        <mesh
          key={`post-${i}`}
          position={p.position}
          rotation={[0, p.rotation, 0]}
          castShadow
          receiveShadow
          material={woodDarkMaterial}
        >
          <boxGeometry args={[0.14, fenceHeight, 0.14]} />
        </mesh>
      ))}

      {/* Rails */}
      {rails.map((r, i) => (
        <mesh
          key={`rail-${i}`}
          position={r.position}
          rotation={[0, r.rotation, 0]}
          castShadow
          receiveShadow
          material={woodMaterial}
        >
          <boxGeometry args={[r.length, 0.08, 0.06]} />
        </mesh>
      ))}
    </group>
  );
}
