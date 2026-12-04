import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_CONFIG } from "@/config/sceneConfig";
import { CHARACTER_INPUT } from "@/controls/characterInput";

export function CameraRig() {
  const { camera } = useThree();
  const initialized = useRef(false);
  const distance = useRef(9.3);
  const { camera: cameraConfig } = SCENE_CONFIG;

  useFrame((_, delta) => {
    const target = new THREE.Vector3(
      CHARACTER_INPUT.playerX,
      1,
      CHARACTER_INPUT.playerZ,
    );

    if (!initialized.current) {
      const offset = camera.position.clone().sub(target);

      distance.current = THREE.MathUtils.clamp(
        5.2,
        cameraConfig.minDistance,
        cameraConfig.maxDistance,
      );

      CHARACTER_INPUT.cameraYaw = Math.atan2(offset.x, offset.z);

      CHARACTER_INPUT.cameraPitch = Math.asin(
        THREE.MathUtils.clamp(
          offset.y / Math.max(offset.length(), 0.001),
          -1,
          1,
        ),
      );

      initialized.current = true;
    }

    const yaw = CHARACTER_INPUT.cameraYaw;
    const pitch = THREE.MathUtils.clamp(
      CHARACTER_INPUT.cameraPitch,
      -0.65,
      0.65,
    );

    CHARACTER_INPUT.cameraPitch = pitch;

    const horizontalDistance = Math.cos(pitch) * distance.current;

    const desiredPosition = new THREE.Vector3(
      target.x + Math.sin(yaw) * horizontalDistance,
      target.y + Math.sin(pitch) * distance.current,
      target.z + Math.cos(yaw) * horizontalDistance,
    );

    const smoothing = 1 - Math.exp(-12 * Math.min(delta, 0.05));

    camera.position.lerp(desiredPosition, smoothing);
    camera.lookAt(target);
  });

  return null;
}

