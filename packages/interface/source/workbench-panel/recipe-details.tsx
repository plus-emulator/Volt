import type { Craftable, WorkbenchContent } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { WorkbenchControls } from '../contents-controls.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { CraftButton } from './craft-button.tsx';
import type { Preparation } from './create-preparation.ts';
import type { Material, MaterialFinder } from './follow-stock.ts';
import type { ShownMaterial } from './create-workshop.ts';
import { listUnits } from './list-units.ts';
import { MaterialCells } from './material-cells.tsx';
import { WorkbenchStatus } from './workbench-status.tsx';

interface RecipeDetailsProps {
  readonly workbench: WorkbenchContent;
  readonly recipeCode: Craftable['recipeCode'];
  readonly findMaterial: MaterialFinder;
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
  readonly preparation: Preparation;
}

interface MissedUnit {
  readonly recipe: WorkbenchContent['recipe'];
  readonly unit: ShownMaterial;
}

type Units = readonly ShownMaterial[] | undefined;

const isComplete = (units: Units): boolean => units?.every(({ isMissing }) => !isMissing) ?? false;

const adviseCrafting = (readText: TextReader, units: Units, missedTitle: string | undefined): string => {
  if (!units) return readText('crafting.info.working');
  if (missedTitle) return readText('crafting.info.mixer.notininventory', { product: missedTitle });
  return readText(isComplete(units) ? 'crafting.info.product.complete' : 'crafting.info.product.incomplete');
};

const describeProduct = (product: Material | undefined, missedUnit: Material | undefined) =>
  missedUnit ? { product: missedUnit } : { product, productName: product?.title };

const findProduct = ({ findMaterial, recipeCode, workbench }: RecipeDetailsProps): Material | undefined => {
  const craftable = workbench.craftables?.find((entry) => entry.recipeCode === recipeCode);
  return craftable && findMaterial(craftable.className);
};

export const RecipeDetails = (props: RecipeDetailsProps) => {
  const readText = useWindowTexts();
  const [missed, setMissed] = createSignal<MissedUnit>();
  const missedUnit = () => (missed()?.recipe === props.workbench.recipe ? missed()?.unit : undefined);
  const units = createMemo(
    (): Units => props.workbench.recipe && listUnits(props.workbench.recipe, props.findMaterial),
  );
  const hasEverything = () => isComplete(units());
  const product = createMemo(() => findProduct(props));
  const shownProduct = () => (props.workbench.recipe ? describeProduct(product(), missedUnit()) : {});
  const captionCraft = (): string => {
    if (!props.isOwn) return readText('crafting.btn.notowner');
    return readText(hasEverything() ? 'crafting.btn.craft' : 'crafting.status.recipe.incomplete');
  };
  const start = (): void => {
    const { furnitureId } = props.workbench;
    const code = props.recipeCode;
    props.preparation.start(() => props.controls.craft(furnitureId, code));
  };
  return (
    <>
      <strong>{product()?.title}</strong>
      <MaterialCells
        label={readText('crafting.title.mixer')}
        materials={units() ?? []}
        onSelect={(position) => {
          const unit = units()?.[position];
          if (unit?.isMissing) setMissed({ recipe: props.workbench.recipe, unit });
        }}
      />
      <WorkbenchStatus
        workbench={props.workbench}
        findMaterial={props.findMaterial}
        advice={adviseCrafting(readText, units(), missedUnit()?.title)}
        {...shownProduct()}
      />
      <Show when={props.workbench.recipe}>
        <CraftButton
          title={captionCraft()}
          workbench={props.workbench}
          preparation={props.preparation}
          canCraft={props.isOwn && hasEverything()}
          onStart={start}
        />
      </Show>
    </>
  );
};
