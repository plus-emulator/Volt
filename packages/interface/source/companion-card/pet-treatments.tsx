import {
  type Avatar,
  findHorseTreatment,
  type HorseTreatment,
  listPotionClasses,
  type OwnedFurniture,
  type PetCondition,
} from '@volt/world';
import { createMemo, onSettled } from 'solid-js';
import { type Choice, ConfirmedChoice } from '../confirmed-choice/confirmed-choice.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';
import { stackFurniture } from '../stack-furniture.ts';

interface PetTreatmentsProps {
  readonly pet: Avatar;
  readonly condition: PetCondition;
  readonly controls: RoomControls;
}

const TREATMENT_TITLES: Readonly<Record<HorseTreatment, string>> = {
  coat: 'Coat',
  hairstyle: 'Mane and tail',
  hairDye: 'Mane dye',
  saddle: 'Saddle',
};

export const PetTreatments = (props: PetTreatmentsProps) => {
  const { building, companions, contents } = props.controls;
  const { inventory } = building;
  const furniture = followSource(inventory, () => inventory.furniture);
  const describer = createMemo(() => building.loadDescriber());
  const furnitureFinder = createMemo(() => contents.loadFurnitureFinder());
  const potionTypeIds = createMemo(() => {
    const { plant } = props.condition;
    return plant && listPotionClasses(plant).map((className) => furnitureFinder()(className)?.typeId);
  });
  const canUse = (owned: OwnedFurniture): boolean =>
    potionTypeIds()?.includes(owned.typeId) ?? findHorseTreatment(owned) !== undefined;
  const describe = (owned: OwnedFurniture): Choice => {
    const { title } = describer()(owned);
    const treatment = findHorseTreatment(owned);
    return { id: owned.id, title: treatment ? `${TREATMENT_TITLES[treatment]}: ${title}` : title };
  };
  const choices = createMemo(() =>
    stackFurniture([...(furniture()?.values() ?? [])].filter(canUse)).map(({ top }) => describe(top)),
  );
  onSettled(() => {
    if (!inventory.furniture) building.requestInventory();
  });
  return (
    <ConfirmedChoice
      choices={choices()}
      prompt={`Choose what to use on ${props.pet.name}.`}
      emptyNotice={furniture() ? 'You own nothing that suits this pet now.' : 'Loading your furniture…'}
      question={({ title }) => `Use “${title}” on ${props.pet.name}? It is used up.`}
      onConfirm={(furnitureId) => companions.commands.care.treat(props.pet.accountId, furnitureId)}
    />
  );
};
