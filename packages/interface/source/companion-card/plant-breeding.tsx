import type { Avatar } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { BreedingQuestion } from '../breeding-question/breeding-question.tsx';
import { followSource } from '../follow-source.ts';
import { PetPicker } from '../pet-picker/pet-picker.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface PlantBreedingProps {
  readonly plant: Avatar;
  readonly controls: RoomControls;
  readonly onClose: () => void;
}

export const PlantBreeding = (props: PlantBreedingProps) => {
  const { companions, room } = props.controls;
  const readText = useWindowTexts();
  const partners = followSource(room, () => companions.breeding.listPartners(props.plant));
  const [pickedId, setPickedId] = createSignal<number>();
  const breed = (partnerId: number): void => {
    companions.care.breed({ petId: props.plant.accountId, partnerId });
    props.onClose();
  };
  return (
    <Show
      when={pickedId()}
      fallback={
        <PetPicker
          pets={partners()}
          controls={props.controls}
          nameCommand={() => readText('infostand.button.breed')}
          onPick={setPickedId}
          onClose={props.onClose}
        />
      }
    >
      {(partnerId) => (
        <BreedingQuestion
          pair={{ petId: props.plant.accountId, partnerId: partnerId() }}
          room={room}
          onRefuse={props.onClose}
          onConsent={() => breed(partnerId())}
        />
      )}
    </Show>
  );
};
