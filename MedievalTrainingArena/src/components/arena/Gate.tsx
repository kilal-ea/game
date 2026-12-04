import { woodMaterial, woodDarkMaterial } from "@/materials";
import { SCENE_CONFIG } from "@/config/sceneConfig";

/**
 * Simple open gate on the +Z side: two tall posts, a lintel,
 * and two half-open door panels.
 */
export function Gate() {
  const { size, gateWidth, fenceHeight } = SCENE_CONFIG.arena;
  const z = size / 2;
  const gateHeight = fenceHeight + 0.8;
  const postX = gateWidth / 2 + 0.15;

  return (
    <group position={[0, 0, z]}>
      {/* Left post */}
      <mesh position={[-postX, gateHeight / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.22, gateHeight, 0.22]} />
      </mesh>
      {/* Right post */}
      <mesh position={[postX, gateHeight / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.22, gateHeight, 0.22]} />
      </mesh>
      {/* Lintel */}
      <mesh position={[0, gateHeight - 0.1, 0]} castShadow receiveShadow material={woodMaterial}>
        <boxGeometry args={[gateWidth + 0.6, 0.2, 0.18]} />
      </mesh>

      {/* Door panel — left, half open */}
      <mesh
        position={[-gateWidth / 2 + 0.05, fenceHeight * 0.6, 0.15]}
        rotation={[0, -Math.PI / 6, 0]}
        castShadow
        receiveShadow
        material={woodMaterial}
      >
        <boxGeometry args={[gateWidth / 2 - 0.1, fenceHeight * 1.1, 0.06]} />
      </mesh>

      {/* Door panel — right, half open */}
      <mesh
        position={[gateWidth / 2 - 0.05, fenceHeight * 0.6, 0.15]}
        rotation={[0, Math.PI / 6, 0]}
        castShadow
        receiveShadow
        material={woodMaterial}
      >
        <boxGeometry args={[gateWidth / 2 - 0.1, fenceHeight * 1.1, 0.06]} />
      </mesh>
    </group>
  );
}
