import { groundMaterial } from "@/materials";

/**
 * A large flat ground plane under and around the arena.
 * Color matches the arena floor, slightly darker for depth.
 */
export function GroundSurroundings() {
  return (
    <mesh
      position={[0, -0.4, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
      material={groundMaterial}
    >
      <planeGeometry args={[400, 400, 1, 1]} />
    </mesh>
  );
}
