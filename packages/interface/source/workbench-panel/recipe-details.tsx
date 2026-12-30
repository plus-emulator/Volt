import type { Craftable, Ingredient, WorkbenchContent } from '@volt/world';
import { Show } from 'solid-js';
import type { WorkbenchControls } from '../contents-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { MaterialFinder } from './follow-stock.ts';
import { MaterialGrid } from './material-grid.tsx';

interface RecipeDetailsProps {
  readonly workbench: WorkbenchContent;
  readonly recipeCode: Craftable['recipeCode'];
  readonly findMaterial: MaterialFinder;
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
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
  return (
    <Show when={props.workbench.recipe} fallback={<p>{readText('crafting.info.working')}</p>}>
      <MaterialGrid title="This recipe needs" materials={listNeeded()} />
      <Show when={!props.workbench.isCrafting && !props.workbench.outcome?.madeClassName}>
        <PushButton
          isMainAction
          isDisabled={!props.isOwn || !hasEverything()}
          onPress={() => props.controls.craft(props.workbench.furnitureId, props.recipeCode)}
        >
          {readText(
            props.isOwn
              ? hasEverything()
                ? 'crafting.btn.craft'
                : 'crafting.status.recipe.incomplete'
              : 'crafting.btn.notowner',
          )}
        </PushButton>
      </Show>
    </Show>
  );
};
