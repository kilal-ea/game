import { useMemo } from "react";
import { woodDarkMaterial } from "@/materials";

interface TreeData {
  position: [number, number, number];
  scale: number;
}

/**
 * Ring of low-poly coniferous trees far from the arena.
 * Purely visual — no shadows, no physics.
 * Positions are deterministic (no Math.random) so the scene
 * looks the same on every reload.
 */
export function DistantTrees() {
  const trees = useMemo<TreeData[]>(() => {
    const result: TreeData[] = [];
    const count = 60;
    const innerRadius = 32;
    const outerRadius = 70;

    // Simple deterministic pseudo-random
    const rand = (seed: number) => {
      const x = Math.sin(seed * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(i) * 0.4;
      const radius = innerRadius + rand(i + 100) * (outerRadius - innerRadius);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const scale = 0.8 + rand(i + 200) * 1.2;
      result.push({ position: [x, 0, z], scale });
    }

    return result;
  }, []);

  return (
    <group>
      {trees.map((t, i) => (
        <Tree key={`tree-${i}`} position={t.position} scale={t.scale} />
      ))}
    </group>
  );
}

interface TreeProps {
  position: [number, number, number];
  scale: number;
}

function Tree({ position, scale }: TreeProps) {
  const trunkHeight = 3.5;
  const coneRadius = 1.6;
  const coneHeight = 4.5;

  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, trunkHeight / 2, 0]} material={woodDarkMaterial}>
        <cylinderGeometry args={[0.18, 0.25, trunkHeight, 6]} />
      </mesh>
      {/* Three stacked cones (conifer silhouette) */}
      <mesh position={[0, trunkHeight + coneHeight * 0.25, 0]}>
        <coneGeometry args={[coneRadius, coneHeight * 0.55, 7]} />
        <meshStandardMaterial color="#2d4a2b" roughness={1.0} />
      </mesh>
      <mesh position={[0, trunkHeight + coneHeight * 0.65, 0]}>
        <coneGeometry args={[coneRadius * 0.78, coneHeight * 0.5, 7]} />
        <meshStandardMaterial color="#345a30" roughness={1.0} />
      </mesh>
      <mesh position={[0, trunkHeight + coneHeight * 1.05, 0]}>
        <coneGeometry args={[coneRadius * 0.55, coneHeight * 0.45, 7]} />
        <meshStandardMaterial color="#3d6638" roughness={1.0} />
      </mesh>
    </group>
  );
}
