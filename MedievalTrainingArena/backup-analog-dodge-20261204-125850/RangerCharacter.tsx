import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { retargetClip } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHARACTER_INPUT } from "@/controls/characterInput";
import { ArmRigProbe } from "./ArmRigProbe";
import { applyTwoBoneArmIK } from "./ArmIK";

const MODEL_PATH =
  "/models/male-ranger/RangerCharacter_Merged_Test.glb";

const UAL_PATH = "/models/animations/UAL1_Standard.glb";

const HEAD_PATH =
  "/models/male-ranger/head-extraction-test/Ranger_Head_Extracted.gltf";

function findSkinnedMesh(
  scene: THREE.Object3D,
  expectedName: string
): THREE.SkinnedMesh | null {
  let result: THREE.SkinnedMesh | null = null;

  scene.traverse((object) => {
    const candidate = object as THREE.SkinnedMesh;

    if (candidate.isSkinnedMesh && candidate.name === expectedName) {
      result = candidate;
    }
  });

  return result;
}

export function RangerCharacter({ showArmRig = false }: { showArmRig?: boolean }) {
  const modelGLTF = useGLTF(MODEL_PATH);
  const ualGLTF = useGLTF(UAL_PATH);
  const headGLTF = useGLTF(HEAD_PATH);

  const modelScene = modelGLTF.scene;
  const ualScene = ualGLTF.scene;
  const headScene = headGLTF.scene;

  const bodyMesh = useMemo(
    () => findSkinnedMesh(modelScene, "Male_Ranger_Body"),
    [modelScene]
  );

  const sourceMesh = useMemo(
    () => findSkinnedMesh(ualScene, "Mannequin_1"),
    [ualScene]
  );

  const rightArmBones = useMemo(() => {
    if (!bodyMesh) return null;

    const skeleton = bodyMesh.skeleton;

    const upperArm = skeleton.getBoneByName("upperarm_r");
    const lowerArm = skeleton.getBoneByName("lowerarm_r");
    const hand = skeleton.getBoneByName("hand_r");

    if (!upperArm || !lowerArm || !hand) return null;

    return { upperArm, lowerArm, hand };
  }, [bodyMesh]);

const attachedMeshes = useMemo(() => {
    if (!bodyMesh) return [];

    const meshes: THREE.SkinnedMesh[] = [];

    modelScene.traverse((object) => {
      const mesh = object as THREE.SkinnedMesh;

      if (mesh.isSkinnedMesh) {
        meshes.push(mesh);
      }
    });

    for (const mesh of meshes) {
      if (mesh !== bodyMesh) {
        mesh.bind(bodyMesh.skeleton, mesh.bindMatrix);
      }

      mesh.frustumCulled = false;
      mesh.visible = true;
    }

    modelScene.updateMatrixWorld(true);

    return meshes;
  }, [modelScene, bodyMesh]);

  // Attach the extracted head, eyebrows and eyes to the Ranger skeleton.
  const headMeshes = useMemo(() => {
    if (!bodyMesh) return [];

    const meshes: THREE.SkinnedMesh[] = [];

    headScene.traverse((object) => {
      const mesh = object as THREE.SkinnedMesh;

      if (mesh.isSkinnedMesh) {
        meshes.push(mesh);
      }
    });

    for (const mesh of meshes) {
      mesh.bind(bodyMesh.skeleton, mesh.bindMatrix);
      mesh.frustumCulled = false;
      mesh.visible = true;
    }

    headScene.updateMatrixWorld(true);

    return meshes;
  }, [headScene, bodyMesh]);

  const animationClips = useMemo(() => {
    if (!bodyMesh || !sourceMesh) return null;

    const names = {
      idle: "Idle_Loop",
      walk: "Walk_Loop",
      sprint: "Sprint_Loop",
    };

    const clips: Record<string, THREE.AnimationClip> = {};

    try {
      for (const [key, name] of Object.entries(names)) {
        const sourceClip =
          ualGLTF.animations.find((clip) => clip.name === name);

        if (!sourceClip) {
continue;
        }

        const retargetedClip = retargetClip(bodyMesh, sourceMesh.skeleton, sourceClip, {
          hip: "pelvis",
          preserveBoneMatrix: true,
          names: Object.fromEntries(
            bodyMesh.skeleton.bones.map((bone) => [bone.name, bone.name])
          ),
        });
        clips[key] = retargetedClip;
      }

      bodyMesh.skeleton.pose();
      modelScene.updateMatrixWorld(true);

      return clips.idle ? clips : null;
    } catch {
      return null;
    }
  }, [bodyMesh, sourceMesh, ualGLTF.animations, modelScene]);

  const characterRoot = useRef<THREE.Group>(null);
  const activeAction = useRef<THREE.AnimationAction | null>(null);
  const currentAnimation = useRef("idle");

  const mixer = useMemo(() => {
    if (!bodyMesh || !animationClips) return null;
    return new THREE.AnimationMixer(bodyMesh);
  }, [bodyMesh, animationClips]);

  useEffect(() => {
    if (!mixer || !animationClips) return;

    const idleAction = mixer.clipAction(animationClips.idle);
    idleAction.reset();
    idleAction.play();

    activeAction.current = idleAction;
    currentAnimation.current = "idle";

    return () => {
      mixer.stopAllAction();
      activeAction.current = null;
      mixer.uncacheRoot(bodyMesh!);
    };
  }, [mixer, animationClips, bodyMesh]);

  useFrame((_, delta) => {
    const root = characterRoot.current;
    const dt = Math.min(delta, 0.05);

    if (root) {
      const turnSpeed = 2.1;

      if (CHARACTER_INPUT.turnLeft) {
        root.rotation.y += turnSpeed * dt;
      }

      if (CHARACTER_INPUT.turnRight) {
        root.rotation.y -= turnSpeed * dt;
      }

      const direction =
        Number(CHARACTER_INPUT.backward) - Number(CHARACTER_INPUT.forward);

      const moving = direction !== 0;
      const running = moving && CHARACTER_INPUT.sprint;
      const speed = running ? 4.2 : 1.8;

      if (moving) {
        root.translateZ(-direction * speed * dt);
      }

      // Keep the character inside the 20m training arena.
      root.position.x = THREE.MathUtils.clamp(root.position.x, -8.5, 8.5);
      root.position.z = THREE.MathUtils.clamp(root.position.z, -8.5, 8.5);

    CHARACTER_INPUT.playerX = root.position.x;
    CHARACTER_INPUT.playerZ = root.position.z;

      const desiredAnimation = running
        ? "sprint"
        : moving
          ? "walk"
          : "idle";

      if (
        mixer &&
        animationClips &&
        desiredAnimation !== currentAnimation.current
      ) {
        const clip = animationClips[desiredAnimation];

        if (clip) {
          const nextAction = mixer.clipAction(clip);
          nextAction.reset();
          nextAction.fadeIn(0.2).play();
          activeAction.current?.fadeOut(0.2);

          activeAction.current = nextAction;
          currentAnimation.current = desiredAnimation;
        }
      }
    }

    mixer?.update(dt);

    // Apply right-arm IK after animation has updated the skeleton.
    if (root && rightArmBones) {
      root.updateWorldMatrix(true, true);

      const { upperArm, lowerArm, hand } = rightArmBones;

      hand.updateWorldMatrix(true, false);

      const handBase = hand.getWorldPosition(new THREE.Vector3());
      const rootRotation = root.getWorldQuaternion(
        new THREE.Quaternion()
      );

      const right = new THREE.Vector3(1, 0, 0)
        .applyQuaternion(rootRotation)
        .normalize();

      const up = new THREE.Vector3(0, 1, 0);

      const lift = CHARACTER_INPUT.handY;

      const target = handBase.clone()
        .addScaledVector(
          right,
          CHARACTER_INPUT.handX * 0.24 + Math.max(0, lift) * 0.16
        )
        .addScaledVector(
          up,
          lift >= 0 ? lift * 0.68 : lift * 0.22
        );

      const poleHint = new THREE.Vector3(0, 0, -1)
        .applyQuaternion(rootRotation);

      applyTwoBoneArmIK(
        upperArm,
        lowerArm,
        hand,
        target,
        poleHint
      );
    }
  });
  if (
    !bodyMesh ||
    !sourceMesh ||
    !animationClips ||
    attachedMeshes.length === 0 ||
    headMeshes.length === 0
  ) {
    return null;
  }

  return (
    <>
      <group ref={characterRoot} position={[2, 0, 0]}>
        <primitive object={modelScene} />
        <primitive object={headScene} />
      </group>
      {showArmRig && <ArmRigProbe bodyMesh={bodyMesh} />}
    </>
  );
}

useGLTF.preload(MODEL_PATH);
useGLTF.preload(UAL_PATH);
useGLTF.preload(HEAD_PATH);

















