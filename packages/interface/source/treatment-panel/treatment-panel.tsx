import {
  type Avatar,
  canTreat,
  findTreatment,
  isHorseTreatment,
  type Player,
  type Room,
  type Treatment,
} from '@volt/world';
import { type Accessor, createMemo, createSignal, Show } from 'solid-js';
import { followHolders } from '../follow-holders.ts';
import { followSource } from '../follow-source.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { PetPicker } from '../pet-picker/pet-picker.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { nameUse } from './describe-treatment.ts';
import { TreatmentQuestionPanel } from './treatment-question.tsx';

const followOwnPets = (room: Room, player: Player): Accessor<readonly Avatar[]> =>
  followHolders(room, {
    kind: 'avatar',
    find: ({ id }) => {
      const avatar = room.avatars.get(id);
      return avatar?.kind === 'pet' && avatar.owner?.id === player.details?.id ? avatar : undefined;
    },
    isSame: Object.is,
  });

export const TreatmentPanel = (
  props: FurniturePanelProps<'building' | 'companions' | 'player' | 'room' | 'selection' | 'view'>,
) => {
  const { building, companions, player, room } = props.controls;
  const readText = useWindowTexts();
  const placed = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.furnitureId));
  const owned = followSource(building.inventory, (inventory) => inventory.find(props.furnitureId));
  const product = createMemo(() => ({ kind: 'floor', typeId: (placed() ?? owned())?.typeId ?? 0 }) as const);
  const className = createMemo(() => building.loadClassName(product()));
  const describer = createMemo(() => building.loadDescriber());
  const ownPets = followOwnPets(room, player);
  const patients = createMemo(() => ownPets().filter((pet) => canTreat(className(), pet)));
  const [pickedId, setPickedId] = createSignal<number>();
  const groomer = createMemo(() => companions.loadPetGroomer());
  const groom = (pet: Avatar, treatment: Treatment): Avatar =>
    isHorseTreatment(treatment) ? { ...pet, figure: groomer()(pet.figure, product().typeId) } : pet;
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
