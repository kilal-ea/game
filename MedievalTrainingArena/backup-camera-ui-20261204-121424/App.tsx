// src/App.tsx
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_CONFIG } from "@/config/sceneConfig";
import { ArenaScene } from "@/scene/ArenaScene";
import { CharacterControls } from "@/controls/CharacterControls";

export default function App() {
  const { camera } = SCENE_CONFIG;

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", overflow: "hidden" }}>
      <Canvas
        shadows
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
        {/* أضف الضباب هنا كعنصر داخل المشهد */}
        <fog attach="fog" args={[SCENE_CONFIG.colors.sky, 60, 300]} />
        
        <ArenaScene />
      </Canvas>
      <CharacterControls />
    </div>
  );
}
