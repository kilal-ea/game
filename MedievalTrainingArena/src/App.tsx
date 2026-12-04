import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_CONFIG } from "@/config/sceneConfig";
import { ArenaScene } from "@/scene/ArenaScene";
import { CharacterControls } from "@/controls/CharacterControls";

export default function App() {
  const { camera } = SCENE_CONFIG;
  const [cameraMode, setCameraMode] = useState(false);
  const [armRigVisible, setArmRigVisible] = useState(false);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden" }}>
      <Canvas
        shadows
        style={{ touchAction: "none" }}
        camera={{
          fov: camera.fov,
          position: camera.position,
          near: 0.1,
          far: 500,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(SCENE_CONFIG.colors.sky);
        }}
      >
        <fog attach="fog" args={[SCENE_CONFIG.colors.sky, 60, 300]} />
        <ArenaScene armRigVisible={armRigVisible} />
      </Canvas>

      <CharacterControls
        cameraMode={cameraMode}
        onCameraModeChange={setCameraMode}
        armRigVisible={armRigVisible}
        onArmRigVisibleChange={setArmRigVisible}
      />
    </div>
  );
}

