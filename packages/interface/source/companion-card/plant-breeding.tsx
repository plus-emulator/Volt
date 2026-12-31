import { type Avatar, findPetSpecies } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PetPicker } from '../pet-picker/pet-picker.tsx';
import type { RoomControls } from '../room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { BreedingQuestion } from './breeding-question.tsx';

interface PlantBreedingProps {
  readonly plant: Avatar;
  readonly controls: RoomControls;
  readonly onClose: () => void;
}

export const PlantBreeding = (props: PlantBreedingProps) => {
  const { companions, room } = props.controls;
  const readText = useWindowTexts();
  const isPartner = (avatar: Avatar): boolean =>
    avatar.canBreed &&
    avatar.roomIndex !== props.plant.roomIndex &&
    avatar.owner?.id === props.plant.owner?.id &&
    findPetSpecies(avatar) === 'plant';
  const partners = followSource(room, ({ avatars }) => [...avatars.values()].filter(isPartner));
  const [pickedId, setPickedId] = createSignal<number>();
  const breed = (partnerId: number): void => {
    companions.care.breed(props.plant.accountId, partnerId);
    props.onClose();
  };
  return (
    <Show
      when={partners().find(({ accountId }) => accountId === pickedId())}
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
      {(partner) => (
        <BreedingQuestion
          plant={props.plant}
          partner={partner()}
          onRefuse={props.onClose}
          onConsent={() => breed(partner().accountId)}
        />
      )}
    </Show>
  );
};
