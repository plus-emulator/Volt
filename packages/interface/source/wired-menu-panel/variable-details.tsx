import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER, type WiredVariable } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { HolderList } from './holder-list.tsx';
import { HoldingList } from './holding-list.tsx';
import { isKept } from './is-kept.ts';
import { PlayerHoldingList } from './player-holding-list.tsx';
import { VariableFacts } from './variable-facts.tsx';
import type { VariablePageProps } from './variable-page-props.ts';
import styles from './wired-menu-panel.module.css';

type View = 'facts' | 'holders' | 'holdings';

const listViews = (variable: WiredVariable): readonly SelectOption<View>[] => [
  { value: 'facts', title: 'About' },
  ...(variable.holder === FURNITURE_HOLDER || variable.holder === PLAYER_HOLDER
    ? [{ value: 'holders' as const, title: 'In this room' }]
    : []),
  ...(variable.holder === PLAYER_HOLDER && isKept(variable)
    ? [{ value: 'holdings' as const, title: 'All players' }]
    : []),
];

export const VariableDetails = (props: VariablePageProps) => {
  const [wantedView, setWantedView] = createSignal<View>('facts');
  const [openAccountId, setOpenAccountId] = createSignal<number>();
  const views = () => listViews(props.variable);
  const view = () => (views().some(({ value }) => value === wantedView()) ? wantedView() : 'facts');
  return (
    <>
      <h3 class={styles['heading']}>{props.variable.name}</h3>
      <TabBar tabs={views()} chosen={view()} onChoose={setWantedView} />
      <Switch>
        <Match when={view() === 'facts'}>
          <VariableFacts {...props} />
          <Show when={props.variable.holder === ROOM_HOLDER}>
            <PushButton onPress={() => props.onInspect({ holder: ROOM_HOLDER, objectId: 0 })}>See its value</PushButton>
          </Show>
        </Match>
        <Match when={view() === 'holders'}>
          <HolderList {...props} />
        </Match>
        <Match when={view() === 'holdings'}>
          <Show when={openAccountId()} keyed fallback={<HoldingList {...props} onOpen={setOpenAccountId} />}>
            {(accountId) => (
              <PlayerHoldingList
                controls={props.controls}
                accountId={accountId}
                onClose={() => setOpenAccountId(undefined)}
              />
            )}
          </Show>
        </Match>
      </Switch>
    </>
  );
};
