import { createEffect, createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './safety-panel.module.css';

interface BlockedPlayersProps {
  readonly controls: SafetyControls;
}

interface BlockedPlayerProps extends BlockedPlayersProps {
  readonly accountId: number;
}

const ROW_HEIGHT = 46;

const BlockedPlayer = (props: BlockedPlayerProps) => {
  const names = followSource(props.controls.blockList, ({ namesById }) => namesById);
  const name = () => names().get(props.accountId);
  createEffect(
    () => props.accountId,
    (accountId) => {
      if (!props.controls.blockList.namesById.has(accountId)) props.controls.commands.requestBlockedName(accountId);
    },
  );
  return (
    <div class={styles['row']}>
      <span class={styles['words']}>{name() ?? 'Loading the name…'}</span>
      <PushButton label={`Unblock ${name() ?? ''}`} onPress={() => props.controls.commands.unblock(props.accountId)}>
        Unblock
      </PushButton>
    </div>
  );
};

export const BlockedPlayers = (props: BlockedPlayersProps) => {
  const blockedIds = followSource(props.controls.blockList, (blockList) => blockList.blockedIds);
  const entries = createMemo(() => [...blockedIds()].map((accountId) => ({ accountId })));
  return (
    <>
      <p class={styles['text']}>
        Blocked players cannot enter your rooms, become your friend or send you gifts. You can block a player on their
        avatar or profile.
      </p>
      <div class={styles['rows']}>
        <Show when={entries().length > 0} fallback="You have blocked nobody.">
          <VirtualGrid entries={entries()} cellHeight={ROW_HEIGHT}>
            {(entry) => <BlockedPlayer accountId={entry().accountId} controls={props.controls} />}
          </VirtualGrid>
        </Show>
      </div>
    </>
  );
};
