import type { WorkbenchContent } from '@volt/world';
import type { WorkbenchControls } from '../contents-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { Material } from './follow-stock.ts';
import { MaterialGrid } from './material-grid.tsx';

interface MixtureProps {
  readonly workbench: WorkbenchContent;
  readonly mixture: readonly { readonly id: number; readonly material: Material }[];
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
  readonly onRemove: (position: number) => void;
}

const describeMixture = (mixture: WorkbenchContent['mixture']): string => {
  if (!mixture) return 'Searching for recipes…';
  const { isComplete, otherRecipeCount } = mixture;
  const others = otherRecipeCount > 0 ? ` Recipes with more ingredients: ${otherRecipeCount}.` : '';
  if (isComplete) return `You found a recipe!${others}`;
  return others ? `Not quite.${others}` : 'No recipe uses these together.';
};

export const Mixture = (props: MixtureProps) => (
  <>
    <MaterialGrid
      title="Your mixture"
      materials={props.mixture.map(({ material }) => material)}
      onSelect={props.onRemove}
    />
    <p>{describeMixture(props.workbench.mixture)}</p>
    <PushButton
      isMainAction
      isDisabled={!props.isOwn || !props.workbench.mixture?.isComplete}
      onPress={() =>
        props.controls.craftMixture(
          props.workbench.furnitureId,
          props.mixture.map(({ id }) => id),
        )
      }
    >
      Craft
    </PushButton>
  </>
);
