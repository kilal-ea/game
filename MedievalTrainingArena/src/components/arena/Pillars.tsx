import { woodMaterial, woodDarkMaterial, stoneMaterial } from "@/materials";
import { SCENE_CONFIG } from "@/config/sceneConfig";

/**
 * Four stone-based wooden pillars at the arena corners,
 * each with a diagonal brace and a small cap.
 */
export function Pillars() {
  const half = SCENE_CONFIG.arena.size / 2;
  const h = SCENE_CONFIG.arena.fenceHeight + 0.6;

  const corners: [number, number][] = [
    [-half, -half],
    [half, -half],
    [-half, half],
    [half, half],
  ];

  return (
    <group>
      {corners.map(([x, z], i) => (
        <group key={`corner-${i}`} position={[x, 0, z]}>
          {/* Stone base */}
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={stoneMaterial}>
            <boxGeometry args={[0.6, 0.5, 0.6]} />
          </mesh>

          {/* Wooden post */}
          <mesh position={[0, 0.5 + h / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
            <boxGeometry args={[0.3, h, 0.3]} />
          </mesh>

          {/* Cap */}
          <mesh position={[0, 0.5 + h + 0.06, 0]} castShadow receiveShadow material={woodMaterial}>
            <boxGeometry args={[0.45, 0.12, 0.45]} />
          </mesh>

          {/* Diagonal brace inward */}
          <mesh
            position={[0, 1.1, 0.35]}
            rotation={[Math.PI / 4, 0, 0]}
            castShadow
            receiveShadow
            material={woodMaterial}
          >
            <boxGeometry args={[0.1, 0.9, 0.1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
