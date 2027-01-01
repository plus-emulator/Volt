import type { WorkbenchContent } from '@volt/world';
import { Show } from 'solid-js';
import type { WorkbenchControls } from '../contents-controls.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { CraftButton } from './craft-button.tsx';
import type { Preparation } from './create-preparation.ts';
import type { Workshop } from './create-workshop.ts';
import { MaterialCells } from './material-cells.tsx';
import { WorkbenchStatus } from './workbench-status.tsx';

interface MixtureProps {
  readonly workbench: WorkbenchContent;
  readonly workshop: Workshop;
  readonly isOwn: boolean;
  readonly controls: WorkbenchControls;
  readonly preparation: Preparation;
}

const describeCount = (readText: TextReader, mixture: WorkbenchContent['mixture']): string => {
  if (!mixture) return readText('crafting.info.working');
  const number = mixture.otherRecipeCount;
  if (mixture.isComplete) {
    return number > 0
      ? readText('crafting.info.mixer.hit.plus.others', { number })
      : readText('crafting.info.mixer.hit');
  }
  return number > 0 ? readText('crafting.info.mixer.others', { number }) : readText('crafting.info.mixer.nohit');
};

const describeMixture = (readText: TextReader, { workbench, workshop }: MixtureProps): string => {
  if (workshop.hasLostIngredient()) return readText('crafting.status.recipe.incomplete');
  if (workshop.mixture().length === 0) return readText('crafting.info.mixer.empty');
  return describeCount(readText, workbench.mixture);
};

const captionCraft = (readText: TextReader, isOwn: boolean, isComplete: boolean): string => {
  if (!isOwn) return readText('crafting.btn.notowner');
  return readText(isComplete ? 'crafting.btn.craft' : 'crafting.status.mixer.notavailable');
};

export const Mixture = (props: MixtureProps) => {
  const readText = useWindowTexts();
  const isCounting = () =>
    props.workshop.mixture().length > 0 && !props.workshop.hasLostIngredient() && !props.workbench.mixture;
  const isComplete = () => !props.workshop.hasLostIngredient() && (props.workbench.mixture?.isComplete ?? false);
  const start = (): void => {
    const { furnitureId } = props.workbench;
    const ingredientIds = props.workshop.mixture().map(({ id }) => id);
    props.preparation.start(() => props.controls.craftMixture(furnitureId, ingredientIds));
  };
  return (
    <>
      <Show when={props.workshop.failedTitle()}>{(title) => <strong>{title()}</strong>}</Show>
      <MaterialCells
        label={readText('crafting.title.mixer')}
        materials={props.workshop.mixture().map(({ material }) => material)}
        onSelect={props.workshop.removeIngredient}
      />
      <WorkbenchStatus
        workbench={props.workbench}
        findMaterial={props.workshop.findMaterial()}
        advice={describeMixture(readText, props)}
      />
      <Show when={!isCounting()}>
        <CraftButton
          title={captionCraft(readText, props.isOwn, isComplete())}
          workbench={props.workbench}
          preparation={props.preparation}
          canCraft={props.isOwn && isComplete()}
          onStart={start}
        />
      </Show>
    </>
  );
};
