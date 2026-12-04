import { groundMaterial, stoneMaterial } from "@/materials";
import { SCENE_CONFIG } from "@/config/sceneConfig";

/**
 * Arena floor: a raised square of compacted earth with a stone border.
 * Raised slightly (0.1) to stand out from the surrounding terrain.
 */
export function Ground() {
  const size = SCENE_CONFIG.arena.size;
  const thickness = SCENE_CONFIG.arena.groundThickness;
  const borderWidth = 0.4;

  return (
    <group>
      {/* Main dirt floor */}
      <mesh
        position={[0, -thickness / 2, 0]}
        receiveShadow
        material={groundMaterial}
      >
        <boxGeometry args={[size, thickness, size]} />
      </mesh>

      {/* Stone border — 4 slabs around the edge */}
      <mesh
        position={[0, 0.02, -size / 2 + borderWidth / 2]}
        receiveShadow
        castShadow
        material={stoneMaterial}
      >
        <boxGeometry args={[size, 0.06, borderWidth]} />
      </mesh>
      <mesh
        position={[0, 0.02, size / 2 - borderWidth / 2]}
        receiveShadow
        castShadow
        material={stoneMaterial}
      >
        <boxGeometry args={[size, 0.06, borderWidth]} />
      </mesh>
      <mesh
        position={[-size / 2 + borderWidth / 2, 0.02, 0]}
        receiveShadow
        castShadow
        material={stoneMaterial}
      >
        <boxGeometry args={[borderWidth, 0.06, size]} />
      </mesh>
      <mesh
        position={[size / 2 - borderWidth / 2, 0.02, 0]}
        receiveShadow
        castShadow
        material={stoneMaterial}
      >
        <boxGeometry args={[borderWidth, 0.06, size]} />
      </mesh>
    </group>
  );
}
