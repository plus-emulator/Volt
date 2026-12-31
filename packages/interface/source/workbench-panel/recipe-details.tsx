import type { Craftable, Ingredient, WorkbenchContent } from '@volt/world';
import { Show } from 'solid-js';
import type { WorkbenchControls } from '../contents-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { CraftButton } from './craft-button.tsx';
import type { Preparation } from './create-preparation.ts';
import type { MaterialFinder } from './follow-stock.ts';
import { MaterialGrid } from './material-grid.tsx';

interface RecipeDetailsProps {
  readonly workbench: WorkbenchContent;
  readonly recipeCode: Craftable['recipeCode'];
  readonly findMaterial: MaterialFinder;
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
  readonly preparation: Preparation;
}

export const RecipeDetails = (props: RecipeDetailsProps) => {
  const readText = useWindowTexts();
  const countOwned = ({ className }: Ingredient): number => props.findMaterial(className).ownedIds.length;
  const hasEverything = () => props.workbench.recipe?.every((needed) => countOwned(needed) >= needed.amount) ?? false;
  const listNeeded = () =>
    (props.workbench.recipe ?? []).map((needed) => ({
      ...props.findMaterial(needed.className),
      note: `${countOwned(needed)}/${needed.amount}`,
    }));
  const start = (): void => {
    const { furnitureId } = props.workbench;
    const code = props.recipeCode;
    props.preparation.start(() => props.controls.craft(furnitureId, code));
  };
  return (
    <Show when={props.workbench.recipe} fallback={<p>{readText('crafting.info.working')}</p>}>
      <MaterialGrid title="This recipe needs" materials={listNeeded()} />
      <CraftButton
        title={readText(
          props.isOwn
            ? hasEverything()
              ? 'crafting.btn.craft'
              : 'crafting.status.recipe.incomplete'
            : 'crafting.btn.notowner',
        )}
        workbench={props.workbench}
        preparation={props.preparation}
        canCraft={props.isOwn && hasEverything()}
        onStart={start}
      />
    </Show>
  );
};
