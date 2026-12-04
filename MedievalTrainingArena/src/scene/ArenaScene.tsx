import { Lighting } from "./Lighting";
import { CameraRig } from "@/camera/CameraRig";
import { Environment } from "@/components/environment/Environment";
import { Arena } from "@/components/arena/Arena";
import { TrainingDummy } from "@/components/dummy/TrainingDummy";
import { RangerCharacter } from "@/components/character/RangerCharacter";

interface ArenaSceneProps {
  armRigVisible: boolean;
}

export function ArenaScene({ armRigVisible }: ArenaSceneProps) {
  return (
    <>
      <Lighting />
      <Environment />
      <Arena />
      <TrainingDummy />
      <RangerCharacter showArmRig={armRigVisible} />
      <CameraRig />
    </>
  );
}



