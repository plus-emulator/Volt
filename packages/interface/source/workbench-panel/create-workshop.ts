import type { WorkbenchContent } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { followStock, type Material, type MaterialFinder } from './follow-stock.ts';

export interface ShownMaterial extends Material {
  readonly isSelected?: boolean;
  readonly count?: number;
  readonly isMissing?: boolean;
}

export interface Workshop {
  readonly findMaterial: Accessor<MaterialFinder>;
  readonly recipeCode: Accessor<string>;
  readonly failedTitle: Accessor<string>;
  readonly isMixing: Accessor<boolean>;
  readonly recipes: Accessor<readonly ShownMaterial[]>;
  readonly stock: Accessor<readonly ShownMaterial[]>;
  readonly mixture: Accessor<readonly { readonly id: number; readonly material: Material }[]>;
  readonly hasLostIngredient: Accessor<boolean>;
  readonly openRecipe: (position: number) => void;
  readonly addIngredient: (position: number) => void;
  readonly removeIngredient: (position: number) => void;
}

const MOST_INGREDIENTS = 10;

const createMixture = (materials: Accessor<readonly Material[]>, workbench: Accessor<WorkbenchContent>) => {
  const [pressedIds, setChosenIds] = createSignal<readonly number[]>([]);
  const chosenIds = () => (workbench().outcome ? [] : pressedIds());
  const mixture = createMemo(() =>
    chosenIds().flatMap((id) => {
      const material = materials().find(({ ownedIds }) => ownedIds.includes(id));
      return material ? [{ id, material }] : [];
    }),
  );
  const stock = createMemo(() => {
    const mixedIds = new Set(mixture().map(({ id }) => id));
    return materials().map((material) => {
      const ownedIds = material.ownedIds.filter((id) => !mixedIds.has(id));
      return { ...material, ownedIds, count: ownedIds.length, isMissing: ownedIds.length === 0 };
    });
  });
  const hasLostIngredient = () => mixture().length < chosenIds().length;
  return { hasLostIngredient, mixture, setChosenIds, stock };
};

const createRecipeChoice = (workbench: Accessor<WorkbenchContent>, findMaterial: Accessor<MaterialFinder>) => {
  const [chosenCode, setChosenCode] = createSignal<string>();
  const hasFailed = () => workbench().outcome?.madeClassName === '';
  const failedTitle = (): string => {
    const failed = workbench().craftables?.find((craftable) => craftable.recipeCode === chosenCode());
    return failed && hasFailed() ? findMaterial()(failed.className).title : '';
  };
  return {
    chooseRecipe: setChosenCode,
    failedTitle,
    recipeCode: () => (hasFailed() ? '' : (chosenCode() ?? '')),
    isMixing: () => hasFailed() || chosenCode() === '',
  };
};

export const createWorkshop = (
  controls: Pick<HotelControls, 'building' | 'contents'>,
  workbench: Accessor<WorkbenchContent>,
  canChange: Accessor<boolean>,
): Workshop => {
  const { workbench: commands } = controls.contents;
  const findMaterial = followStock(controls);
  const { chooseRecipe, failedTitle, isMixing, recipeCode } = createRecipeChoice(workbench, findMaterial);
  const materials = createMemo(() => workbench().ingredients.map(findMaterial()));
  const { hasLostIngredient, mixture, setChosenIds, stock } = createMixture(materials, workbench);
  const mix = (furnitureIds: readonly number[]): void => {
    if (!canChange()) return;
    chooseRecipe('');
    setChosenIds(furnitureIds);
    commands.mix(workbench(), furnitureIds);
  };
  const listMixed = () => mixture().map(({ id }) => id);
  return {
    findMaterial,
    recipeCode,
    failedTitle,
    isMixing,
    recipes: () =>
      (workbench().craftables ?? []).map((craftable) => ({
        ...findMaterial()(craftable.className),
        isSelected: craftable.recipeCode === recipeCode(),
      })),
    stock,
    mixture,
    hasLostIngredient,
    openRecipe: (position) => {
      const code = workbench().craftables?.[position]?.recipeCode;
      if (!code || !canChange()) return;
      chooseRecipe(code);
      setChosenIds([]);
      commands.openRecipe(workbench(), code);
    },
    addIngredient: (position) => {
      const [id] = stock()[position]?.ownedIds ?? [];
      if (id !== undefined && mixture().length < MOST_INGREDIENTS) mix([...listMixed(), id]);
    },
    removeIngredient: (position) => mix(listMixed().toSpliced(position, 1)),
  };
};
