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

  const legBones = useMemo(() => {
    if (!bodyMesh) return null;

    const skeleton = bodyMesh.skeleton;

    const thighL = skeleton.getBoneByName("thigh_l");
    const calfL = skeleton.getBoneByName("calf_l");
    const thighR = skeleton.getBoneByName("thigh_r");
    const calfR = skeleton.getBoneByName("calf_r");
    const footL = skeleton.getBoneByName("foot_l");
    const footR = skeleton.getBoneByName("foot_r");

    if (!thighL || !calfL || !thighR || !calfR || !footL || !footR) return null;

    return { thighL, calfL, thighR, calfR, footL, footR };
  }, [bodyMesh]);

  const legDiagnostic = useRef<{
    elapsed: number;
    samples: Array<Record<string, unknown>>;
  }>({
    elapsed: 0,
    samples: [],
  });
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

    const legBoneNames = [
      "thigh_l", "calf_l", "foot_l", "ball_l", "ball_leaf_l",
      "thigh_r", "calf_r", "foot_r", "ball_r", "ball_leaf_r",
    ];

    const clips: Record<string, THREE.AnimationClip> = {};

    try {
      for (const [key, name] of Object.entries(names)) {
        const sourceClip = ualGLTF.animations.find(
          (clip) => clip.name === name
        );

        if (!sourceClip) {
          console.warn(`[LEG ANIMATION] Missing source clip: ${name}`);
          continue;
        }

        const retargetedClip = retargetClip(
          bodyMesh,
          sourceMesh.skeleton,
          sourceClip,
          {
            hip: "pelvis",
            preserveBoneMatrix: true,
            names: Object.fromEntries(
              bodyMesh.skeleton.bones.map((bone) => [bone.name, bone.name])
            ),
          }
        );

        const lowerBodyTracks = retargetedClip.tracks.filter((track) =>
          legBoneNames.some(
            (boneName) =>
              track.name.startsWith(`${boneName}.`) ||
              track.name.includes(`bones[${boneName}]`) ||
              track.name.includes(`.${boneName}.`)
          )
        );

        if (lowerBodyTracks.length === 0) {
          console.error(
            `[LEG ANIMATION] No leg tracks matched for ${name}`,
            retargetedClip.tracks.map((track) => track.name)
          );
          continue;
        }

        clips[key] = new THREE.AnimationClip(
          `${name}_LowerBody`,
          retargetedClip.duration,
          lowerBodyTracks
        );

        console.log(`[LOWER BODY ANIMATION] ${name}`, {
          originalTracks: retargetedClip.tracks.length,
          selectedTracks: lowerBodyTracks.length,
          tracks: lowerBodyTracks.map((track) => track.name),
        });
      }

      bodyMesh.skeleton.pose();
      modelScene.updateMatrixWorld(true);

      return clips.idle ? clips : null;
    } catch (error) {
      console.error("[LEG ANIMATION] Failed to create clips:", error);
      return null;
    }
  }, [bodyMesh, sourceMesh, ualGLTF.animations, modelScene]);

  const characterRoot = useRef<THREE.Group>(null);
  const activeAction = useRef<THREE.AnimationAction | null>(null);
  const currentAnimation = useRef("idle");
  const dodgeState = useRef({
    remaining: 0,
    x: 0,
    y: 0,
  });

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
      // Smoothly rotate the character body toward the camera heading.
      // PI offset assumes the model faces local +Z.
      const targetBodyYaw = CHARACTER_INPUT.cameraYaw + Math.PI;
      const yawDifference = Math.atan2(
        Math.sin(targetBodyYaw - root.rotation.y),
        Math.cos(targetBodyYaw - root.rotation.y),
      );

      root.rotation.y += yawDifference * (1 - Math.exp(-10 * dt));

      // Combine keyboard and analog movement.
      let moveX = THREE.MathUtils.clamp(
        CHARACTER_INPUT.keyboardX + CHARACTER_INPUT.analogX,
        -1,
        1
      );

      let moveY = THREE.MathUtils.clamp(
        CHARACTER_INPUT.keyboardY + CHARACTER_INPUT.analogY,
        -1,
        1
      );

      const inputLength = Math.sqrt(moveX * moveX + moveY * moveY);

      if (inputLength > 1) {
        moveX /= inputLength;
        moveY /= inputLength;
      }

      // Convert camera-relative input into world-space movement.
      const cameraYaw = CHARACTER_INPUT.cameraYaw;
      const cameraSin = Math.sin(cameraYaw);
      const cameraCos = Math.cos(cameraYaw);

      const worldMoveX = moveX * cameraCos - moveY * cameraSin;
      const worldMoveZ = -moveX * cameraSin - moveY * cameraCos;

      // Consume a dodge request once.
      if (
        Math.abs(CHARACTER_INPUT.dodgeX) > 0.01 ||
        Math.abs(CHARACTER_INPUT.dodgeY) > 0.01
      ) {
        const dodgeLength = Math.sqrt(
          CHARACTER_INPUT.dodgeX * CHARACTER_INPUT.dodgeX +
          CHARACTER_INPUT.dodgeY * CHARACTER_INPUT.dodgeY
        );

        if (dodgeLength > 0.01) {
          dodgeState.current.x = CHARACTER_INPUT.dodgeX / dodgeLength;
          dodgeState.current.y = CHARACTER_INPUT.dodgeY / dodgeLength;
          dodgeState.current.remaining = 0.22;
        }

        CHARACTER_INPUT.dodgeX = 0;
        CHARACTER_INPUT.dodgeY = 0;
      }

      const dodge = dodgeState.current;
      const dodging = dodge.remaining > 0;

      const moving = inputLength > 0.08;
      const running = moving && CHARACTER_INPUT.sprint;

      if (dodging) {
        const dodgeSpeed = 6.5;

        const worldDodgeX = dodge.x * cameraCos - dodge.y * cameraSin;
        const worldDodgeZ = -dodge.x * cameraSin - dodge.y * cameraCos;

        root.position.x += worldDodgeX * dodgeSpeed * dt;
        root.position.z += worldDodgeZ * dodgeSpeed * dt;

        dodge.remaining = Math.max(0, dodge.remaining - dt);
      } else if (moving) {
        const speed = running ? 4.2 : 1.8;

        root.position.x += worldMoveX * speed * dt;
        root.position.z += worldMoveZ * speed * dt;
      }

      // Keep the character inside the 20m training arena.
      root.position.x = THREE.MathUtils.clamp(root.position.x, -8.5, 8.5);
      root.position.z = THREE.MathUtils.clamp(root.position.z, -8.5, 8.5);

      CHARACTER_INPUT.playerX = root.position.x;
      CHARACTER_INPUT.playerZ = root.position.z;

      const desiredAnimation = dodging
        ? "sprint"
        : running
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

    // Temporary read-only leg animation diagnostic.
    if (
      legBones &&
      currentAnimation.current === "walk" &&
      legDiagnostic.current.samples.length < 10
    ) {
      const diagnostic = legDiagnostic.current;
      diagnostic.elapsed += dt;

      if (diagnostic.elapsed >= 0.14) {
        diagnostic.elapsed -= 0.14;

        bodyMesh?.updateWorldMatrix(true, true);

        const captureBone = (bone: THREE.Bone) => {
          bone.updateWorldMatrix(true, false);

          const worldQuaternion = bone.getWorldQuaternion(
            new THREE.Quaternion()
          );

          const worldPosition = bone.getWorldPosition(
            new THREE.Vector3()
          );

          const worldAxis = (axis: THREE.Vector3) =>
            axis
              .applyQuaternion(worldQuaternion)
              .toArray()
              .map((value) => Number(value.toFixed(4)));

          return {
            localQuaternion: bone.quaternion
              .toArray()
              .map((value) => Number(value.toFixed(4))),
            worldQuaternion: worldQuaternion
              .toArray()
              .map((value) => Number(value.toFixed(4))),
            worldPosition: worldPosition
              .toArray()
              .map((value) => Number(value.toFixed(4))),
            worldX: worldAxis(new THREE.Vector3(1, 0, 0)),
            worldY: worldAxis(new THREE.Vector3(0, 1, 0)),
            worldZ: worldAxis(new THREE.Vector3(0, 0, 1)),
          };
        };

        diagnostic.samples.push({
          sample: diagnostic.samples.length + 1,
          thigh_l: captureBone(legBones.thighL),
          calf_l: captureBone(legBones.calfL),
          thigh_r: captureBone(legBones.thighR),
          calf_r: captureBone(legBones.calfR),
          foot_l: captureBone(legBones.footL),
          foot_r: captureBone(legBones.footR),
        });

        if (diagnostic.samples.length === 10) {
          console.log(
            "[LEG WALK DIAGNOSTIC]",
            JSON.stringify(diagnostic.samples, null, 2)
          );
        }
      }
    }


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























