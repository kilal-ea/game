import { DummyBody } from "./DummyBody";
import { DummySupport } from "./DummySupport";
import { SCENE_CONFIG } from "@/config/sceneConfig";

/**
 * The full training dummy.
 *
 * NOTE: This is a TEMPORARY placeholder. In a later phase,
 * this component will be replaced by a real humanoid character
 * loaded from a GLTF file (Superhero_Male_FullBody + modular outfit).
 * The Arena component does NOT import this file — only the scene does.
 * That keeps the arena independent from the dummy's implementation.
 */
export function TrainingDummy() {
  const { position } = SCENE_CONFIG.dummy;

  return (
    <group position={position}>
      <DummySupport />
      <DummyBody />
    </group>
  );
}
