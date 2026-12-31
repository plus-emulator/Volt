import { createEffect } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { describeRefusal } from './describe-refusal.ts';
import styles from './wired-menu-panel.module.css';

interface ClearVariableProps {
  readonly controls: WiredMenuControls;
  readonly variableId: string;
}

const CLEARED = 'Nobody in this room holds it any more.';

export const ClearVariable = (props: ClearVariableProps) => {
  const { commands, menu } = props.controls;
  const confirmation = createConfirmation('The hotel did not answer.');
  const holders = followSource(menu, ({ content }) => content.holders);
  const refusal = followSource(menu, ({ content }) => content.refusal);
  const clear = (): void => {
    commands.clearVariable(props.variableId);
    commands.requestHolders(props.variableId);
  };
  createEffect(holders, (shown) => {
    if (shown?.variableId === props.variableId) {
      confirmation.settle(shown.values.size === 0 ? CLEARED : describeRefusal('failed'));
    }
  });
  createEffect(refusal, (reason) => {
    if (reason) confirmation.settle(describeRefusal(reason));
  });
  return (
    <>
      <p class={styles['text']}>
        {confirmation.stage() === 'confirming'
          ? 'Everybody loses this variable and its value, also players who are away. This cannot be undone.'
          : confirmation.notice()}
      </p>
      <ButtonRow>
        <ConfirmationButtons
          title="Take it from everybody"
          confirmation={confirmation}
          onStart={() => confirmation.ask()}
          onConfirm={() => confirmation.send(clear)}
        />
      </ButtonRow>
    </>
  );
};
