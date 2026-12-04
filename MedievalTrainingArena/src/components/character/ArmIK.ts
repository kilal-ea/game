import * as THREE from "three";

function rotateBoneToward(
  bone: THREE.Bone,
  child: THREE.Bone,
  desiredDirection: THREE.Vector3
) {
  bone.updateWorldMatrix(true, false);
  child.updateWorldMatrix(true, false);

  const bonePosition = bone.getWorldPosition(new THREE.Vector3());
  const childPosition = child.getWorldPosition(new THREE.Vector3());

  const currentDirection = childPosition.sub(bonePosition);

  if (currentDirection.lengthSq() < 1e-8 || desiredDirection.lengthSq() < 1e-8) {
    return;
  }

  currentDirection.normalize();
  desiredDirection.normalize();

  const delta = new THREE.Quaternion().setFromUnitVectors(
    currentDirection,
    desiredDirection
  );

  const currentWorldRotation = bone.getWorldQuaternion(
    new THREE.Quaternion()
  );

  const desiredWorldRotation = delta.multiply(currentWorldRotation);

  const parent = bone.parent;
  if (!parent) return;

  parent.updateWorldMatrix(true, false);

  const parentWorldRotation = parent.getWorldQuaternion(
    new THREE.Quaternion()
  );

  bone.quaternion
    .copy(parentWorldRotation.invert())
    .multiply(desiredWorldRotation);

  bone.updateWorldMatrix(true, true);
}

export function applyTwoBoneArmIK(
  upperArm: THREE.Bone,
  lowerArm: THREE.Bone,
  hand: THREE.Bone,
  target: THREE.Vector3,
  poleHint: THREE.Vector3
) {
  upperArm.updateWorldMatrix(true, true);

  const shoulder = upperArm.getWorldPosition(new THREE.Vector3());
  const elbow = lowerArm.getWorldPosition(new THREE.Vector3());
  const wrist = hand.getWorldPosition(new THREE.Vector3());

  const upperLength = shoulder.distanceTo(elbow);
  const lowerLength = elbow.distanceTo(wrist);

  if (upperLength < 0.01 || lowerLength < 0.01) return;

  const toTarget = target.clone().sub(shoulder);
  const rawDistance = toTarget.length();

  if (rawDistance < 1e-6) return;

  const maxReach = upperLength + lowerLength - 0.005;
  const minReach = Math.abs(upperLength - lowerLength) + 0.005;

  const distance = THREE.MathUtils.clamp(
    rawDistance,
    minReach,
    maxReach
  );

  const direction = toTarget.normalize();

  const along =
    (upperLength * upperLength -
      lowerLength * lowerLength +
      distance * distance) /
    (2 * distance);

  const height = Math.sqrt(
    Math.max(0, upperLength * upperLength - along * along)
  );

  // Preserve the current elbow bend direction.
  const pole = elbow.clone().sub(shoulder);
  pole.addScaledVector(direction, -pole.dot(direction));

  if (pole.lengthSq() < 1e-6) {
    pole.copy(poleHint);
    pole.addScaledVector(direction, -pole.dot(direction));
  }

  if (pole.lengthSq() < 1e-6) {
    pole.set(0, 0, 1);
    pole.addScaledVector(direction, -pole.dot(direction));
  }

  pole.normalize();

  const desiredElbow = shoulder
    .clone()
    .addScaledVector(direction, along)
    .addScaledVector(pole, height);

  // Rotate the upper arm first, then solve the forearm.
  rotateBoneToward(
    upperArm,
    lowerArm,
    desiredElbow.sub(shoulder)
  );

  lowerArm.updateWorldMatrix(true, true);

  const newElbow = lowerArm.getWorldPosition(new THREE.Vector3());

  rotateBoneToward(
    lowerArm,
    hand,
    target.clone().sub(newElbow)
  );
}
