import type { WorkbenchContent } from '@volt/world';
import { Show } from 'solid-js';
import type { WorkbenchControls } from '../contents-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import type { Material } from './follow-stock.ts';
import { MaterialGrid } from './material-grid.tsx';

interface MixtureProps {
  readonly workbench: WorkbenchContent;
  readonly mixture: readonly { readonly id: number; readonly material: Material }[];
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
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
  const isComplete = () => props.workbench.mixture?.isComplete ?? false;
  return (
    <>
      <MaterialGrid
        title="Your mixture"
        materials={props.mixture.map(({ material }) => material)}
        onSelect={props.onRemove}
      />
      <p>{describeMixture(readText, props.workbench.mixture)}</p>
      <Show when={!props.workbench.isCrafting && !props.workbench.outcome?.madeClassName}>
        <PushButton
          isMainAction
          isDisabled={!props.isOwn || !isComplete()}
          onPress={() =>
            props.controls.craftMixture(
              props.workbench.furnitureId,
              props.mixture.map(({ id }) => id),
            )
          }
        >
          {captionCraft(readText, props.isOwn, isComplete())}
        </PushButton>
      </Show>
    </>
  );
};
