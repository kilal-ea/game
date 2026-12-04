import { useMemo } from "react";

interface HillData {
  position: [number, number, number];
  scale: [number, number, number];
}

/**
 * Very distant, very flat hills to break the horizon.
 * Placed far beyond the trees. No shadows, no interaction.
 */
export function DistantHills() {
  const hills = useMemo<HillData[]>(() => {
    const result: HillData[] = [];
    const count = 14;
    const radius = 130;

    const rand = (seed: number) => {
      const x = Math.sin(seed * 34.123) * 27182.182;
      return x - Math.floor(x);
    };

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(i) * 0.5;
      const r = radius + rand(i + 50) * 40;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const sx = 25 + rand(i + 100) * 30;
      const sy = 6 + rand(i + 150) * 8;
      const sz = 25 + rand(i + 200) * 30;
      result.push({ position: [x, -sy * 0.4, z], scale: [sx, sy, sz] });
    }

    return result;
  }, []);

  return (
    <group>
      {hills.map((h, i) => (
        <mesh key={`hill-${i}`} position={h.position} scale={h.scale}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#4a5a3e" roughness={1.0} />
        </mesh>
      ))}
    </group>
  );
}
