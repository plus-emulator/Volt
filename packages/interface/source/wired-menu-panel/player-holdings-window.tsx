import { type HoldingOwner, PLAYER_HOLDER } from '@volt/world';
import { createEffect, createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { createSearching } from '../searching-icon/create-searching.ts';
import { SearchingIcon } from '../searching-icon/searching-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { VariableWrite, WiredMenuControls } from '../wired-menu-controls.ts';
import { HoldingOwnerFacts } from './holding-owner-facts.tsx';
import styles from './player-holdings-window.module.css';
import { VariableValues } from './variable-values.tsx';

interface PlayerHoldingsWindowProps {
  readonly controls: WiredMenuControls;
  readonly owner: HoldingOwner;
  readonly onClose: () => void;
}

const HOLDINGS_RULES: WindowRules = {
  size: [339, 512],
  place: [85, 46],
  margins: [33, 1, 1],
  resize: { height: [400, 650] },
};

export const PlayerHoldingsWindow = (props: PlayerHoldingsWindowProps) => {
  const text = useWiredTexts();
  const { commands, menu, openProfile } = props.controls;
  const holdings = followSource(menu, ({ content }) => content.playerHoldings);
  const shown = createMemo(() =>
    holdings()?.accountId === props.owner.accountId && holdings()?.holderType === props.owner.holderType
      ? holdings()
      : undefined,
  );
  const values = createMemo(() => {
    const kept = shown()?.values;
    return kept && new Map([...kept].map(([id, { value }]) => [id, value] as const));
  });
  const { isSearching, start } = createSearching(shown);
  const request = (owner: HoldingOwner): void => {
    start();
    commands.openPlayerHoldings(owner);
  };
  const change = (write: VariableWrite): void => {
    start();
    commands.changeHolding(props.owner, write);
  };
  createEffect(() => props.owner, request);
  return (
    <Panel title={text('wiredmenu.variable_management_detail.title')} rules={HOLDINGS_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <div class={styles['top']}>
          <p class={styles['note']}>{text('wiredmenu.variable_management_detail.info')}</p>
          <PushButton onPress={() => request(props.owner)}>{text('wiredmenu.list_view.refresh')}</PushButton>
          <span class={styles['searching']}>
            <SearchingIcon isSearching={isSearching()} />
          </span>
        </div>
        <HoldingOwnerFacts owner={props.owner} holdings={shown()} onOpenProfile={openProfile} />
        <VariableValues
          title={text('wiredmenu.variable_management_detail.variables')}
          controls={props.controls}
          holder={PLAYER_HOLDER}
          values={values()}
          isKeptOnly
          onChange={change}
        />
      </div>
    </Panel>
  );
};
