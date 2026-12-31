import type { WorkbenchContent } from '@volt/world';
import type { WorkbenchControls } from '../contents-controls.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { CraftButton } from './craft-button.tsx';
import type { Preparation } from './create-preparation.ts';
import type { Material } from './follow-stock.ts';
import { MaterialGrid } from './material-grid.tsx';

interface MixtureProps {
  readonly workbench: WorkbenchContent;
  readonly mixture: readonly { readonly id: number; readonly material: Material }[];
  readonly hasLostIngredient: boolean;
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
  readonly preparation: Preparation;
  readonly onRemove: (position: number) => void;
}

const describeMixture = (readText: TextReader, mixture: WorkbenchContent['mixture']): string => {
  if (!mixture) return readText('crafting.info.working');
  const number = mixture.otherRecipeCount;
  if (mixture.isComplete) {
    return number > 0
      ? readText('crafting.info.mixer.hit.plus.others', { number })
      : readText('crafting.info.mixer.hit');
  }
  return number > 0 ? readText('crafting.info.mixer.others', { number }) : readText('crafting.info.mixer.nohit');
};

const captionCraft = (readText: TextReader, isOwn: boolean, isComplete: boolean): string => {
  if (!isOwn) return readText('crafting.btn.notowner');
  return readText(isComplete ? 'crafting.btn.craft' : 'crafting.status.mixer.notavailable');
};

export const Mixture = (props: MixtureProps) => {
  const readText = useWindowTexts();
  const isComplete = () => !props.hasLostIngredient && (props.workbench.mixture?.isComplete ?? false);
  const start = (): void => {
    const { furnitureId } = props.workbench;
    const ingredientIds = props.mixture.map(({ id }) => id);
    props.preparation.start(() => props.controls.craftMixture(furnitureId, ingredientIds));
  };
  return (
    <>
      <MaterialGrid
        title="Your mixture"
        materials={props.mixture.map(({ material }) => material)}
        onSelect={props.onRemove}
      />
      <p>
        {props.hasLostIngredient
          ? readText('crafting.status.recipe.incomplete')
          : describeMixture(readText, props.workbench.mixture)}
      </p>
      <CraftButton
        title={captionCraft(readText, props.isOwn, isComplete())}
        workbench={props.workbench}
        preparation={props.preparation}
        canCraft={props.isOwn && isComplete()}
        onStart={start}
      />
    </>
  );
};
