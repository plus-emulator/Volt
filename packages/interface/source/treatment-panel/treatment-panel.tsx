import { type Avatar, findPetSpecies, type Treatment } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { TreatmentWindow } from '../treatment-window/treatment-window.tsx';

const PATIENTS = {
  coat: 'horse',
  hairstyle: 'horse',
  hairDye: 'horse',
  saddle: 'horse',
  revived: 'plant',
  rebred: 'plant',
  fertilised: 'plant',
} as const satisfies Record<Treatment, string>;

const ADULT_PLANT_LEVEL = 7;

const isReadyFor = (treatment: Treatment, plant: Avatar): boolean => {
  if (treatment === 'revived') return plant.canRevive;
  if (treatment === 'rebred') return plant.petLevel >= ADULT_PLANT_LEVEL && !plant.canRevive && !plant.canBreed;
  if (treatment === 'fertilised') return plant.petLevel < ADULT_PLANT_LEVEL && !plant.canRevive;
  return true;
};

export const createTreatmentPanel = (treatment: Treatment) => (props: LivePanelProps) => {
  const { building, companions, player, room } = props.controls;
  const furniture = followFurniture(props);
  const describer = createMemo(() => building.loadDescriber());
  const productName = () => describer()({ kind: 'floor', typeId: furniture().typeId }).title;
  const isPatient = (avatar: Avatar): boolean =>
    avatar.kind === 'pet' &&
    avatar.owner?.id === player.details?.id &&
    findPetSpecies(avatar) === PATIENTS[treatment] &&
    isReadyFor(treatment, avatar);
  const patients = followSource(room, ({ avatars }) => [...avatars.values()].filter(isPatient));
  return (
    <TreatmentWindow
      title="Use on a pet"
      choices={patients().map((pet) => ({
        id: pet.accountId,
        title: pet.name,
        pet,
        productName: productName(),
        treatment,
      }))}
      prompt="Choose the pet to use this on."
      emptyNotice="None of your pets in this room can use this."
      onTreat={(petId) => companions.commands.care.treat(petId, props.furnitureId)}
      onClose={props.onClose}
    />
  );
};
