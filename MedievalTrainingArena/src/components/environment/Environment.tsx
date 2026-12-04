import { Sky } from "@react-three/drei";
import { GroundSurroundings } from "./GroundSurroundings";
import { DistantTrees } from "./DistantTrees";
import { DistantHills } from "./DistantHills";

/**
 * Full environment: sky, distant ground, trees, hills.
 * Does NOT include the arena itself.
 */
export function Environment() {
  return (
    <group>
      {/* Physical sky — sun position matches the directional light */}
      <Sky
        distance={450000}
        sunPosition={[25, 35, 20]}
        inclination={0.49}
        azimuth={0.25}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />

      <GroundSurroundings />
      <DistantTrees />
      <DistantHills />
    </group>
  );
}
