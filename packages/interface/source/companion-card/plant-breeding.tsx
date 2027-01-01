import type { Avatar } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { BreedingQuestion } from '../breeding-question/breeding-question.tsx';
import { followSource } from '../follow-source.ts';
import { hasSameItems } from '../has-same-items.ts';
import { PetPicker } from '../pet-picker/pet-picker.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface PlantBreedingProps {
  readonly plant: Avatar;
  readonly controls: Pick<HotelControls, 'companions' | 'room' | 'selection' | 'view'>;
  readonly onClose: () => void;
}

export const PlantBreeding = (props: PlantBreedingProps) => {
  const { companions, room } = props.controls;
  const readText = useWindowTexts();
  const partners = createMemo(
    followSource(room, () => companions.breeding.listPartners(props.plant)),
    { equals: hasSameItems },
  );
  const [pickedId, setPickedId] = createSignal<number>();
  const partner = () => partners().find(({ accountId }) => accountId === pickedId());
  createEffect(
    () => pickedId() !== undefined && partner() === undefined,
    (hasLostPartner) => {
      if (hasLostPartner) setPickedId(undefined);
    },
  );
  const breed = (partnerId: number): void => {
    companions.care.breed({ petId: props.plant.accountId, partnerId });
    props.onClose();
  };
  return (
    <Show
      when={partner()}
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
      {(picked) => (
        <BreedingQuestion
          pair={{ petId: props.plant.accountId, partnerId: picked().accountId }}
          room={room}
          onRefuse={props.onClose}
          onConsent={() => breed(picked().accountId)}
        />
      )}
    </Show>
  );
};
