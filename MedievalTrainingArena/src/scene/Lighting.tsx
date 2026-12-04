import { SCENE_CONFIG } from "@/config/sceneConfig";

export function Lighting() {
  const { lighting } = SCENE_CONFIG;

  return (
    <>
      <ambientLight intensity={lighting.ambientIntensity} />
      <hemisphereLight args={["#cfe0f0", "#3a2a1a", 0.35]} />
      <directionalLight
        position={lighting.sunPosition}
        intensity={lighting.sunIntensity}
        castShadow
        shadow-mapSize-width={lighting.shadowMapSize}
        shadow-mapSize-height={lighting.shadowMapSize}
        shadow-camera-near={0.5}
        shadow-camera-far={120}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
    </>
  );
}
