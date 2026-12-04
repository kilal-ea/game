import { woodMaterial, woodDarkMaterial, strawMaterial } from "@/materials";

/**
 * Environmental props around the arena:
 * - Barrels (wooden cylinders with dark hoops).
 * - Crates (stacked wooden boxes).
 * - Straw training targets.
 * Positions are hand-picked to look intentional, not random.
 */
export function TrainingProps() {
  return (
    <group>
      {/* Barrels — front-left */}
      <Barrel position={[-6, 0, 6]} />
      <Barrel position={[-7, 0, 5.2]} />
      <Barrel position={[-6.4, 0.9, 5.5]} scale={0.85} />

      {/* Barrels — back-right */}
      <Barrel position={[6.5, 0, -6]} />
      <Barrel position={[7.2, 0, -5.2]} />

      {/* Crates — front-right */}
      <Crate position={[6, 0.4, 6]} size={0.8} />
      <Crate position={[6.9, 0.4, 6.1]} size={0.8} />
      <Crate position={[6.4, 1.2, 6.05]} size={0.7} />

      {/* Crates — back-left */}
      <Crate position={[-6.5, 0.5, -6.2]} size={1.0} />
      <Crate position={[-7.3, 0.35, -5.6]} size={0.7} />

      {/* Straw targets — two, flanking the dummy area */}
      <StrawTarget position={[-3.2, 0, -1.5]} />
      <StrawTarget position={[3.2, 0, -1.5]} />
    </group>
  );
}

interface PositionProps {
  position: [number, number, number];
}

function Barrel({ position, scale = 1 }: PositionProps & { scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow material={woodMaterial}>
        <cylinderGeometry args={[0.4, 0.4, 0.9, 16]} />
      </mesh>
      {/* Top and bottom hoops */}
      <mesh position={[0, 0.36, 0]} castShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.42, 0.42, 0.06, 16]} />
      </mesh>
      <mesh position={[0, -0.36, 0]} castShadow material={woodDarkMaterial}>
        <cylinderGeometry args={[0.42, 0.42, 0.06, 16]} />
      </mesh>
    </group>
  );
}

function Crate({ position, size }: PositionProps & { size: number }) {
  return (
    <mesh position={position} castShadow receiveShadow material={woodMaterial}>
      <boxGeometry args={[size, size, size]} />
    </mesh>
  );
}

function StrawTarget({ position }: PositionProps) {
  return (
    <group position={position}>
      {/* Post */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow material={woodDarkMaterial}>
        <boxGeometry args={[0.12, 1.8, 0.12]} />
      </mesh>
      {/* Straw bundle body */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow material={strawMaterial}>
        <cylinderGeometry args={[0.35, 0.45, 1.0, 12]} />
      </mesh>
      {/* Straw "head" */}
      <mesh position={[0, 1.75, 0]} castShadow receiveShadow material={strawMaterial}>
        <sphereGeometry args={[0.28, 12, 12]} />
      </mesh>
    </group>
  );
}
