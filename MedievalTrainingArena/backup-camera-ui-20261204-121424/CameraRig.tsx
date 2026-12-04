import { OrbitControls } from "@react-three/drei";
import { SCENE_CONFIG } from "@/config/sceneConfig";

export function CameraRig() {
  const { camera } = SCENE_CONFIG;

  return (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      target={camera.target}
      minDistance={camera.minDistance}
      maxDistance={camera.maxDistance}
      maxPolarAngle={camera.maxPolarAngle}
      enablePan
      panSpeed={0.8}
      rotateSpeed={0.7}
      zoomSpeed={0.9}
    />
  );
}
