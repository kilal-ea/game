export const CHARACTER_INPUT = {
  // Keyboard movement
  keyboardX: 0,
  keyboardY: 0,

  // Touch / mouse analog movement
  analogX: 0,
  analogY: 0,

  // One-frame dodge request
  dodgeX: 0,
  dodgeY: 0,

  sprint: false,

  // Persistent relative hand touchpad target
  handX: 0,
  handY: 0,

  // Hand pointer velocity
  handVelocityX: 0,
  handVelocityY: 0,
  handActive: false,

  // Player position shared with camera
  playerX: 2,
  playerZ: 0,

  // Shared camera look state
  cameraYaw: 0,
  cameraPitch: 0,
  cameraLookActive: false,
};

export function resetCharacterInput() {
  CHARACTER_INPUT.keyboardX = 0;
  CHARACTER_INPUT.keyboardY = 0;
  CHARACTER_INPUT.analogX = 0;
  CHARACTER_INPUT.analogY = 0;
  CHARACTER_INPUT.dodgeX = 0;
  CHARACTER_INPUT.dodgeY = 0;
  CHARACTER_INPUT.sprint = false;

  CHARACTER_INPUT.handVelocityX = 0;
  CHARACTER_INPUT.handVelocityY = 0;
  CHARACTER_INPUT.handActive = false;
  CHARACTER_INPUT.cameraLookActive = false;
}

