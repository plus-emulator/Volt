import type { PlantCondition } from '@volt/world';
import { Show } from 'solid-js';
import type { PetCare } from '../companion-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

const WATERED_SHARE = 0.98;

interface PlantCommandsProps {
  readonly petId: number;
  readonly plant: PlantCondition;
  readonly care: PetCare;
  readonly isOwn: boolean;
  readonly onBreed: () => void;
}

export const PlantCommands = (props: PlantCommandsProps) => {
  const readText = useWindowTexts();
  const isThirsty = () => props.plant.secondsToLive < props.plant.longestSecondsToLive * WATERED_SHARE;
  return (
    <>
      <PushButton
        isDisabled={props.plant.secondsToLive <= 0 || !isThirsty()}
        onPress={() => props.care.water(props.petId)}
      >
        {readText('infostand.button.pettreat')}
      </PushButton>
      <Show when={props.isOwn && props.plant.canBreed}>
        <PushButton onPress={props.onBreed}>{readText('infostand.button.breed')}</PushButton>
        <PushButton onPress={() => props.care.toggleBreedingPermission(props.petId)}>
          {props.plant.hasBreedingPermission ? 'Only I may breed' : 'Let others breed'}
        </PushButton>
      </Show>
    </>
  );
};
