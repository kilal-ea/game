import { Ground } from "./Ground";
import { Fence } from "./Fence";
import { Pillars } from "./Pillars";
import { Gate } from "./Gate";
import { TrainingProps } from "./TrainingProps";

/**
 * The full training arena.
 * Composes ground, fence, pillars, gate, and props.
 *
 * NOTE: The training dummy is intentionally NOT included here.
 * It lives at src/components/dummy/TrainingDummy.tsx and is placed
 * into the scene separately by ArenaScene. This keeps the arena
 * independent from the dummy's implementation.
 */
export function Arena() {
  return (
    <group>
      <Ground />
      <Fence />
      <Pillars />
      <Gate />
      <TrainingProps />
    </group>
  );
}
