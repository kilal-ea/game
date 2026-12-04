import { useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SkinnedMesh } from "three";
import { CHARACTER_INPUT } from "@/controls/characterInput";

interface ArmRigProbeProps {
  bodyMesh: SkinnedMesh;
}

export function ArmRigProbe({ bodyMesh }: ArmRigProbeProps) {
  const output = useRef<HTMLPreElement>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    elapsed.current += delta;

    if (elapsed.current < 0.15 || !output.current) return;
    elapsed.current = 0;

    const skeleton = bodyMesh.skeleton;
    const names = [
      "clavicle_r",
      "upperarm_r",
      "lowerarm_r",
      "hand_r",
      "clavicle_l",
      "upperarm_l",
      "lowerarm_l",
      "hand_l",
    ];

    const positions: Record<string, THREE.Vector3> = {};
    const lines: string[] = ["ARM RIG — LIVE MEASUREMENTS"];

    for (const name of names) {
      const bone = skeleton.getBoneByName(name);

      if (!bone) {
        lines.push(`${name}: NOT FOUND`);
        continue;
      }

      bone.updateWorldMatrix(true, false);

      const position = bone.getWorldPosition(new THREE.Vector3());
      positions[name] = position;

      const quaternion = bone.getWorldQuaternion(new THREE.Quaternion());
      const rotation = new THREE.Euler().setFromQuaternion(quaternion);

      lines.push(
        `${name}: P(${position.x.toFixed(3)}, ${position.y.toFixed(3)}, ${position.z.toFixed(3)}) R(${rotation.x.toFixed(2)}, ${rotation.y.toFixed(2)}, ${rotation.z.toFixed(2)})`
      );
    }

    const segments = [
      ["clavicle_r", "upperarm_r"],
      ["upperarm_r", "lowerarm_r"],
      ["lowerarm_r", "hand_r"],
      ["clavicle_l", "upperarm_l"],
      ["upperarm_l", "lowerarm_l"],
      ["lowerarm_l", "hand_l"],
    ];

    lines.push("", "LOCAL BONE HIERARCHY");

    for (const name of names) {
      const bone = skeleton.getBoneByName(name);
      if (!bone) continue;

      const parent = bone.parent;
      const p = bone.position;
      const q = bone.quaternion;

      lines.push(
        `${name} parent=${parent?.name || "none"} localP=(${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}) localQ=(${q.x.toFixed(3)},${q.y.toFixed(3)},${q.z.toFixed(3)},${q.w.toFixed(3)})`
      );
    }

    lines.push("", "SEGMENT LENGTHS");

    for (const [a, b] of segments) {
      if (positions[a] && positions[b]) {
        lines.push(
          `${a} -> ${b}: ${positions[a].distanceTo(positions[b]).toFixed(4)}`
        );
      }
    }

    lines.push(
      "",
      `Touchpad target: X=${CHARACTER_INPUT.handX.toFixed(3)} Y=${CHARACTER_INPUT.handY.toFixed(3)}`,
      `Touchpad velocity: X=${CHARACTER_INPUT.handVelocityX.toFixed(3)} Y=${CHARACTER_INPUT.handVelocityY.toFixed(3)}`,
      `Touch active: ${CHARACTER_INPUT.handActive}`
    );

    output.current.textContent = lines.join("\n");
  });

  return (
    <Html fullscreen>
      <pre
        ref={output}
        style={{
          position: "absolute",
          top: "8px",
          left: "8px",
          margin: 0,
          padding: "10px",
          color: "#a7f3d0",
          background: "rgba(0,0,0,0.82)",
          fontSize: "10px",
          lineHeight: 1.5,
          fontFamily: "monospace",
          pointerEvents: "auto",
          whiteSpace: "pre-wrap",
          maxWidth: "560px",
          zIndex: 9999,
        }}
      >
        Reading arm skeleton...
      </pre>
    </Html>
  );
}


