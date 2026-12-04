import { woodMaterial, woodDarkMaterial, metalMaterial } from "@/materials";

/**
 * Wooden support structure holding the dummy.
 * - Base cross (four feet).
 * - Central pole reaching up to the pelvis.
 * - Two diagonal braces.
 */
export function DummySupport() {
  const poleHeight = 1.02;   // reaches pelvis
  const baseLength = 1.2;

  return (
    <group>
      {/* Central pole */}
      <mesh position={[0, poleHeight / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.06, 0.08, poleHeight, 10]} />
      </mesh>

      {/* Base cross — along X */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow material={woodMaterial}>
        <boxGeometry args={[baseLength, 0.08, 0.12]} />
      </mesh>
      {/* Base cross — along Z */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow material={woodMaterial}>
        <boxGeometry args={[0.12, 0.08, baseLength]} />
      </mesh>

      {/* Metal ring at pelvis connection */}
      <mesh position={[0, poleHeight, 0]} castShadow material={metalMaterial}>
        <cylinderGeometry args={[0.1, 0.1, 0.04, 12]} />
      </mesh>

      {/* Diagonal braces (front & back) */}
      <mesh
        position={[0, 0.5, 0.22]}
        rotation={[Math.PI / 5, 0, 0]}
        castShadow
        receiveShadow
        material={woodMaterial}
      >
        <boxGeometry args={[0.07, 0.9, 0.07]} />
      </mesh>
      <mesh
        position={[0, 0.5, -0.22]}
        rotation={[-Math.PI / 5, 0, 0]}
        castShadow
        receiveShadow
        material={woodMaterial}
      >
        <boxGeometry args={[0.07, 0.9, 0.07]} />
      </mesh>
    </group>
  );
}
