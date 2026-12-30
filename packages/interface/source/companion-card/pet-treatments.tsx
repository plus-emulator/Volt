import {
  type Avatar,
  findHorseTreatment,
  findPlantTreatment,
  listPotionClasses,
  type OwnedFurniture,
  type PetCondition,
  type Treatment,
} from '@volt/world';
import { createMemo, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';
import { stackFurniture } from '../stack-furniture.ts';
import type { TreatmentChoice } from '../treatment-window/create-treatment-choice.ts';
import { TreatmentWindow } from '../treatment-window/treatment-window.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface PetTreatmentsProps {
  readonly pet: Avatar;
  readonly condition: PetCondition;
  readonly controls: RoomControls;
  readonly onClose: () => void;
}

const USE_KEYS = {
  coat: 'infostand.button.useproduct_shampoo',
  hairstyle: 'infostand.button.useproduct_custom_part',
  hairDye: 'infostand.button.useproduct_custom_part_shampoo',
  saddle: 'infostand.button.useproduct_saddle',
  revived: 'infostand.button.revive_monsterplant',
  rebred: 'infostand.button.rebreed_monsterplant',
  fertilised: 'infostand.button.fertilize_monsterplant',
} as const satisfies Record<Treatment, string>;

export const PetTreatments = (props: PetTreatmentsProps) => {
  const readText = useWindowTexts();
  const { building, companions, contents } = props.controls;
  const { inventory } = building;
  const furniture = followSource(inventory, () => inventory.furniture);
  const describer = createMemo(() => building.loadDescriber());
  const furnitureFinder = createMemo(() => contents.loadFurnitureFinder());
  const potionTypeIds = createMemo(() => {
    const { plant } = props.condition;
    return plant && listPotionClasses(plant).map((className) => furnitureFinder()(className)?.typeId);
  });
  const findTreatment = (owned: OwnedFurniture): Treatment | undefined => {
    const { plant } = props.condition;
    if (!plant) return findHorseTreatment(owned);
    return potionTypeIds()?.includes(owned.typeId) ? findPlantTreatment(plant) : undefined;
  };
  const describe = (owned: OwnedFurniture): readonly TreatmentChoice[] => {
    const treatment = findTreatment(owned);
    if (!treatment) return [];
    const isReplacement = treatment === 'saddle' && props.condition.hasSaddle;
    const useKey = isReplacement ? 'infostand.button.replaceproduct_saddle' : USE_KEYS[treatment];
    const productName = describer()(owned).title;
    return [{ id: owned.id, title: `${readText(useKey)}: ${productName}`, pet: props.pet, productName, treatment }];
  };
  const choices = createMemo(() =>
    stackFurniture([...(furniture()?.values() ?? [])].filter(findTreatment)).flatMap(({ top }) => describe(top)),
  );
  onSettled(() => {
    if (!inventory.furniture) building.requestInventory();
  });
  return (
    <TreatmentWindow
      title={readText('useproduct.widget.title', { name: props.pet.name })}
      choices={choices()}
      prompt={`Choose what to use on ${props.pet.name}.`}
      emptyNotice={furniture() ? 'You own nothing that suits this pet now.' : 'Loading your furniture…'}
      onTreat={(furnitureId) => companions.commands.care.treat(props.pet.accountId, furnitureId)}
      onClose={props.onClose}
    />
  );
};
