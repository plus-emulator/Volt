import { PLAYER_HOLDER } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { VariableWrite, WiredMenuControls } from '../wired-menu-controls.ts';
import { describeRefusal } from './describe-refusal.ts';
import { isKept } from './is-kept.ts';
import { ValueList } from './value-list.tsx';
import styles from './wired-menu-panel.module.css';

interface PlayerHoldingListProps {
  readonly controls: WiredMenuControls;
  readonly accountId: number;
  readonly onClose: () => void;
}

export const PlayerHoldingList = (props: PlayerHoldingListProps) => {
  const { commands, menu, wired } = props.controls;
  const playerHoldings = followSource(menu, ({ content }) => content.playerHoldings);
  const refusal = followSource(menu, ({ content }) => content.refusal);
  const canChange = followSource(wired, (source) => source.canChange);
  const keptVariables = followSource(wired, ({ variables }) =>
    [...variables.values()].filter((variable) => variable.holder === PLAYER_HOLDER && isKept(variable)),
  );
  const shown = () => (playerHoldings()?.accountId === props.accountId ? playerHoldings() : undefined);
  const values = createMemo(
    () =>
      new Map(
        shown()
          ?.values.entries()
          .map(([variableId, { value }]) => [variableId, value] as const),
      ),
  );
  const change = (write: VariableWrite): void => commands.changeHolding(props.accountId, write);
  commands.openPlayerHoldings(props.accountId);
  return (
    <>
      <div class={styles['bar']}>
        <PushButton onPress={() => props.onClose()}>Back</PushButton>
        <h4 class={styles['heading']}>{shown()?.name}</h4>
      </div>
      <Show when={refusal()}>{(reason) => <p class={styles['alert']}>{describeRefusal(reason())}</p>}</Show>
      <Show when={shown()}>
        <ValueList variables={keptVariables()} values={values()} canChange={canChange()} onChange={change} />
      </Show>
    </>
  );
};
