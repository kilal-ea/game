export type CharacterMovementControl =
  | "forward"
  | "backward"
  | "turnLeft"
  | "turnRight"
  | "sprint";
export const CHARACTER_INPUT = {
  forward: false,
  backward: false,
  turnLeft: false,
  turnRight: false,
  sprint: false,

  // Persistent relative touchpad target.
  handX: 0,
  handY: 0,

  // Pointer movement speed, reserved for hand/attack response.
  handVelocityX: 0,
  handVelocityY: 0,
  handActive: false,

  // Player position shared with the follow camera.
  playerX: 2,
  playerZ: 0,
};

export function resetCharacterInput() {
  CHARACTER_INPUT.forward = false;
  CHARACTER_INPUT.backward = false;
  CHARACTER_INPUT.turnLeft = false;
  CHARACTER_INPUT.turnRight = false;
  CHARACTER_INPUT.sprint = false;

  CHARACTER_INPUT.handVelocityX = 0;
  CHARACTER_INPUT.handVelocityY = 0;
  CHARACTER_INPUT.handActive = false;
}


