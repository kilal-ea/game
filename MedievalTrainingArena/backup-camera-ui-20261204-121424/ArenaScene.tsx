import { Lighting } from "./Lighting";
import { CameraRig } from "@/camera/CameraRig";
import { Environment } from "@/components/environment/Environment";
import { Arena } from "@/components/arena/Arena";
import { TrainingDummy } from "@/components/dummy/TrainingDummy";
import { RangerCharacter } from "@/components/character/RangerCharacter";

/**
 * ArenaScene - the full playable scene.
 *
 * Composition order (bottom to top):
 * 1. Lighting       - ambient + sun
 * 2. Environment    - sky, distant ground, trees, hills
 * 3. Arena          - ground, fence, pillars, gate, props
 * 4. TrainingDummy  - temporary humanoid placeholder
 * 5. CameraRig      - orbital camera controls
 *
 * To swap the dummy for a real character later, only
 * the <TrainingDummy /> import and usage changes here.
 * Nothing else in this file needs to be touched.
 */
export function ArenaScene() {
  return (
    <>
      <Lighting />
      <Environment />
      <Arena />
      <TrainingDummy />
      <RangerCharacter />
      <CameraRig />
    </>
  );
}
