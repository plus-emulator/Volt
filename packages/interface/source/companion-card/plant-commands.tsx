import type { PlantCondition } from '@volt/world';
import { Show } from 'solid-js';
import type { PetCare } from '../companion-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

const WATERED_SHARE = 0.98;

interface PlantCommandsProps {
  readonly petId: number;
  readonly plant: PlantCondition;
  readonly care: PetCare;
  readonly isOwn: boolean;
  readonly onBreed: () => void;
}

export const PlantCommands = (props: PlantCommandsProps) => {
  const isThirsty = () => props.plant.secondsToLive < props.plant.longestSecondsToLive * WATERED_SHARE;
  return (
    <>
      <PushButton
        isDisabled={props.plant.secondsToLive <= 0 || !isThirsty()}
        onPress={() => props.care.water(props.petId)}
      >
        Water
      </PushButton>
      <Show when={props.isOwn && props.plant.canBreed}>
        <PushButton onPress={props.onBreed}>Breed</PushButton>
        <PushButton onPress={() => props.care.toggleBreedingPermission(props.petId)}>
          {props.plant.hasBreedingPermission ? 'Only I may breed' : 'Let others breed'}
        </PushButton>
      </Show>
    </>
  );
};
