import { useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SkinnedMesh } from "three";
import { CHARACTER_INPUT } from "@/controls/characterInput";

interface ArmRigProbeProps {
  bodyMesh: SkinnedMesh;
}

const STORAGE_KEY = "medieval_arena_motion_capture";

const IMPORTANT_BONES = [
  "clavicle_r", "upperarm_r", "lowerarm_r", "hand_r",
  "clavicle_l", "upperarm_l", "lowerarm_l", "hand_l",
  "pelvis", "spine", "spine_01", "spine_02", "head",
];

type CompactSnapshot = {
  t: number;
  input: [number, number, number, number, boolean];
  body: [number, number, number];
  bones: Record<string, {
    p: [number, number, number];
    q: [number, number, number, number];
  }>;
};

export function ArmRigProbe({ bodyMesh }: ArmRigProbeProps) {
  const output = useRef<HTMLPreElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  const elapsed = useRef(0);
  const startedAt = useRef<number | null>(null);
  const previous = useRef("");
  const snapshots = useRef<CompactSnapshot[]>([]);

  useFrame(() => {
    elapsed.current += 1 / 60;
    if (elapsed.current < 0.12) return;
    elapsed.current = 0;

    const input: CompactSnapshot["input"] = [
      Number(CHARACTER_INPUT.handX.toFixed(2)),
      Number(CHARACTER_INPUT.handY.toFixed(2)),
      Number(CHARACTER_INPUT.handVelocityX.toFixed(2)),
      Number(CHARACTER_INPUT.handVelocityY.toFixed(2)),
      CHARACTER_INPUT.handActive,
    ];

    const bones: CompactSnapshot["bones"] = {};

    for (const name of IMPORTANT_BONES) {
      const bone = bodyMesh.skeleton.getBoneByName(name);
      if (!bone) continue;

      bone.updateWorldMatrix(true, false);

      const p = bone.getWorldPosition(new THREE.Vector3());
      const q = bone.getWorldQuaternion(new THREE.Quaternion());

      bones[name] = {
        p: [p.x, p.y, p.z].map(v => Number(v.toFixed(3))) as [number, number, number],
        q: [q.x, q.y, q.z, q.w].map(v => Number(v.toFixed(3))) as [number, number, number, number],
      };
    }

    const bodyPosition = bodyMesh.getWorldPosition(new THREE.Vector3());
    const body: [number, number, number] = [
      Number(bodyPosition.x.toFixed(2)),
      Number(bodyPosition.y.toFixed(2)),
      Number(bodyPosition.z.toFixed(2)),
    ];

    const signature = JSON.stringify({ input, bones, body });
    if (signature === previous.current) return;

    previous.current = signature;

    const now = performance.now();
    if (startedAt.current === null) startedAt.current = now;

    const snapshot: CompactSnapshot = {
      t: Number(((now - startedAt.current) / 1000).toFixed(2)),
      input,
      body,
      bones,
    };

    snapshots.current.push(snapshot);
    if (snapshots.current.length > 30) snapshots.current.shift();

    const data = {
      type: "MEDIEVAL_ARENA_DIAGNOSTICS",
      frames: snapshots.current,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (status.current) status.current.textContent = "AUTO-SAVED";
    } catch {
      if (status.current) status.current.textContent = "STORAGE ERROR";
    }

    if (count.current) {
      count.current.textContent = String(snapshots.current.length);
    }

    if (output.current) {
      output.current.textContent =
        `Input X/Y: ${input[0]}, ${input[1]}\n` +
        `Velocity: ${input[2]}, ${input[3]}\n` +
        `Touch active: ${input[4]}\n` +
        `Right hand: ${bones.hand_r?.p.join(", ") ?? "NOT FOUND"}\n` +
        `Right elbow: ${bones.lowerarm_r?.p.join(", ") ?? "NOT FOUND"}\n` +
        `Left hand: ${bones.hand_l?.p.join(", ") ?? "NOT FOUND"}\n` +
        `Saved frames: ${snapshots.current.length}`;
    }
  });

  return (
    <Html fullscreen>
      <div style={{
        position: "absolute",
        top: 8,
        left: 8,
        width: 310,
        maxWidth: "calc(100vw - 24px)",
        padding: 10,
        color: "#a7f3d0",
        background: "rgba(0,0,0,.88)",
        border: "1px solid rgba(167,243,208,.35)",
        borderRadius: 8,
        fontFamily: "monospace",
        fontSize: 11,
        pointerEvents: "none",
        zIndex: 9999,
      }}>
        <strong>COMPACT AUTO RECORDER</strong>
        <div style={{ marginTop: 5 }}>
          Frames: <span ref={count}>0</span>/30
          {" | "}
          <span ref={status}>RECORDING</span>
        </div>
        <pre ref={output} style={{
          whiteSpace: "pre-wrap",
          marginBottom: 0,
          lineHeight: 1.6,
        }}>
          Waiting for movement...
        </pre>
      </div>
    </Html>
  );
}
