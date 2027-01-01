import { type Avatar, canTreat, findTreatment, isHorseTreatment, type Treatment } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { PetPicker } from '../pet-picker/pet-picker.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { nameUse } from './describe-treatment.ts';
import { TreatmentQuestionPanel } from './treatment-question.tsx';

export const TreatmentPanel = (props: LivePanelProps) => {
  const { building, companions, player, room } = props.controls;
  const readText = useWindowTexts();
  const placed = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.furnitureId));
  const owned = followSource(building.inventory, ({ furniture }) => furniture?.get(props.furnitureId));
  const product = createMemo(() => ({ kind: 'floor', typeId: (placed() ?? owned())?.typeId ?? 0 }) as const);
  const className = createMemo(() => building.loadClassName(product()));
  const describer = createMemo(() => building.loadDescriber());
  const ownPets = followSource(room, ({ avatars }) =>
    [...avatars.values()].filter(({ kind, owner }) => kind === 'pet' && owner?.id === player.details?.id),
  );
  const patients = createMemo(() => ownPets().filter((pet) => canTreat(className(), pet)));
  const [pickedId, setPickedId] = createSignal<number>();
  const groomer = createMemo(() => companions.loadPetGroomer());
  const groom = (pet: Avatar, treatment: Treatment): Avatar =>
    isHorseTreatment(treatment)
      ? { ...pet, figure: groomer()({ figure: pet.figure, treatment, typeId: product().typeId }) }
      : pet;
  const choice = createMemo(() => {
    const pet = patients().find(({ accountId }) => accountId === pickedId());
    const treatment = findTreatment(className());
    return pet && treatment && { pet: groom(pet, treatment), treatment, productName: describer()(product()).title };
  });
  const treat = (petId: number): void => {
    companions.care.treat(petId, props.furnitureId);
    props.onClose();
  };
  return (
    <Show
      when={choice()}
      fallback={
        <PetPicker
          pets={patients()}
          controls={props.controls}
          nameCommand={(pet) => nameUse(readText, className(), pet)}
          onPick={setPickedId}
          onClose={props.onClose}
        />
      }
    >
      {(shown) => (
        <TreatmentQuestionPanel
          choice={shown()}
          onRefuse={props.onClose}
          onConsent={() => treat(shown().pet.accountId)}
        />
      )}
    </Show>
  );
};
