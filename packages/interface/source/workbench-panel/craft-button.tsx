import type { WorkbenchContent } from '@volt/world';
import { createEffect, onCleanup, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { Preparation } from './create-preparation.ts';
import styles from './workbench-panel.module.css';

interface CraftButtonProps {
  readonly title: string;
  readonly workbench: WorkbenchContent;
  readonly preparation: Preparation;
  readonly canCraft: boolean;
  readonly onStart: () => void;
}

export const CraftButton = (props: CraftButtonProps) => {
  const readText = useWindowTexts();
  const isPreparing = () => props.preparation.isPreparing();
  createEffect(
    () => props.canCraft,
    (canCraft) => {
      if (!canCraft) props.preparation.cancel();
    },
  );
  onCleanup(() => props.preparation.cancel());
  return (
    <Show when={!props.workbench.isCrafting && !props.workbench.outcome?.madeClassName}>
      <span class={styles['craft']} data-is-preparing={isPreparing() ? '' : undefined}>
        <PushButton
          isMainAction={!isPreparing()}
          isDisabled={!props.canCraft}
          onPress={() => (isPreparing() ? props.preparation.cancel() : props.onStart())}
        >
          {isPreparing() ? readText('generic.cancel') : props.title}
        </PushButton>
      </span>
    </Show>
  );
};
