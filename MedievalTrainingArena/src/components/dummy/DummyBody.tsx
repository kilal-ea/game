import { woodMaterial, woodDarkMaterial, strawMaterial } from "@/materials";

/**
 * Anatomical training dummy built from primitives.
 * Proportions follow ~7.5 heads tall (classic human canon).
 *
 * Coordinate system:
 * - Y = up, dummy stands on y = 0.
 * - Facing +Z (toward the gate).
 * - Total body height: ~1.8 m (head top).
 */
export function DummyBody() {
  // Key heights (meters)
  const footTop = 0.08;
  const kneeY = 0.55;
  const hipY = 1.02;
  const waistY = 1.18;
  const chestY = 1.42;
  const shoulderY = 1.55;
  const neckY = 1.63;
  const headCenter = 1.73;

  return (
    <group>
      {/* ===== LEGS ===== */}
      {/* Left leg */}
      <Leg side={-1} footTop={footTop} kneeY={kneeY} hipY={hipY} />
      {/* Right leg */}
      <Leg side={1} footTop={footTop} kneeY={kneeY} hipY={hipY} />

      {/* ===== PELVIS ===== */}
      <mesh position={[0, hipY + 0.08, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.34, 0.22, 0.22]} />
      </mesh>

      {/* ===== ABDOMEN ===== */}
      <mesh position={[0, waistY, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.32, 0.22, 0.2]} />
      </mesh>

      {/* ===== CHEST ===== */}
      <mesh position={[0, chestY, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.42, 0.32, 0.24]} />
      </mesh>

      {/* ===== SHOULDERS ===== */}
      <mesh position={[-0.27, shoulderY, 0]} castShadow receiveShadow material={woodMaterial}>
        <sphereGeometry args={[0.1, 12, 12]} />
      </mesh>
      <mesh position={[0.27, shoulderY, 0]} castShadow receiveShadow material={woodMaterial}>
        <sphereGeometry args={[0.1, 12, 12]} />
      </mesh>

      {/* ===== ARMS ===== */}
      <Arm side={-1} shoulderY={shoulderY} />
      <Arm side={1} shoulderY={shoulderY} />

      {/* ===== NECK ===== */}
      <mesh position={[0, neckY, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.06, 0.07, 0.12, 10]} />
      </mesh>

      {/* ===== HEAD ===== */}
      <mesh position={[0, headCenter, 0]} castShadow receiveShadow material={woodMaterial}>
        <sphereGeometry args={[0.13, 16, 16]} />
      </mesh>
      {/* Face plate — slightly protruding front */}
      <mesh position={[0, headCenter, 0.1]} castShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.14, 0.14, 0.04]} />
      </mesh>

      {/* ===== STRAW BINDINGS (waist & shoulders) ===== */}
      <mesh position={[0, waistY - 0.05, 0]} castShadow material={strawMaterial}>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 12]} />
      </mesh>
      <mesh position={[0, chestY + 0.1, 0]} castShadow material={strawMaterial}>
        <cylinderGeometry args={[0.24, 0.24, 0.05, 12]} />
      </mesh>
    </group>
  );
}

interface LegProps {
  side: -1 | 1;
  footTop: number;
  kneeY: number;
  hipY: number;
}

function Leg({ side, footTop, kneeY, hipY }: LegProps) {
  const x = side * 0.11;
  return (
    <group>
      {/* Thigh */}
      <mesh position={[x, (kneeY + hipY) / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.09, 0.08, hipY - kneeY, 10]} />
      </mesh>
      {/* Knee */}
      <mesh position={[x, kneeY, 0]} castShadow receiveShadow material={woodMaterial}>
        <sphereGeometry args={[0.08, 10, 10]} />
      </mesh>
      {/* Shin */}
      <mesh position={[x, (footTop + kneeY) / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.07, 0.08, kneeY - footTop, 10]} />
      </mesh>
      {/* Foot */}
      <mesh position={[x, footTop / 2, 0.06]} castShadow receiveShadow material={woodMaterial}>
        <boxGeometry args={[0.13, footTop, 0.28]} />
      </mesh>
    </group>
  );
}

interface ArmProps {
  side: -1 | 1;
  shoulderY: number;
}

function Arm({ side, shoulderY }: ArmProps) {
  const x = side * 0.34;
  const elbowY = shoulderY - 0.32;
  const wristY = shoulderY - 0.62;

  return (
    <group>
      {/* Upper arm */}
      <mesh position={[x, (shoulderY + elbowY) / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.06, 0.06, shoulderY - elbowY, 10]} />
      </mesh>
      {/* Elbow */}
      <mesh position={[x, elbowY, 0]} castShadow receiveShadow material={woodMaterial}>
        <sphereGeometry args={[0.07, 10, 10]} />
      </mesh>
      {/* Forearm */}
      <mesh position={[x, (elbowY + wristY) / 2, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.055, 0.055, elbowY - wristY, 10]} />
      </mesh>
      {/* Hand */}
      <mesh position={[x, wristY - 0.06, 0]} castShadow receiveShadow material={woodMaterial}>
        <sphereGeometry args={[0.07, 10, 10]} />
      </mesh>
    </group>
  );
}
