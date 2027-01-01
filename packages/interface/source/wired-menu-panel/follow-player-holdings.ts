import type { HoldingOwner } from '@volt/world';
import { createEffect, createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { createSearching } from '../searching-icon/create-searching.ts';
import type { VariableWrite } from '../wired-menu-controls.ts';

interface PlayerHoldingsProps {
  readonly controls: Pick<HotelControls, 'wiredMenu'>;
  readonly owner: HoldingOwner;
}

export const followPlayerHoldings = (props: PlayerHoldingsProps) => {
  const { commands, menu } = props.controls.wiredMenu;
  const received = followSource(menu, ({ content }) => content.playerHoldings);
  const holdings = createMemo(() =>
    received()?.accountId === props.owner.accountId && received()?.holderType === props.owner.holderType
      ? received()
      : undefined,
  );
  const values = createMemo(() => {
    const kept = holdings()?.values;
    return kept && new Map([...kept].map(([id, { value }]) => [id, value] as const));
  });
  const { isSearching, start } = createSearching(holdings);
  const request = (owner: HoldingOwner): void => {
    start();
    commands.openPlayerHoldings(owner);
  };
  const change = (write: VariableWrite): void => {
    start();
    commands.changeHolding(props.owner, write);
  };
  createEffect(() => props.owner, request);
  return { holdings, values, isSearching, refresh: () => request(props.owner), change };
};
