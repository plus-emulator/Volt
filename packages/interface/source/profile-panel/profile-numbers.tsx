import type { PlayerProfile } from '@volt/world';
import { For, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './profile-panel.module.css';

interface ProfileNumbersProps {
  readonly shown: PlayerProfile;
  readonly onBrowseRooms: () => void;
}

export const ProfileNumbers = (props: ProfileNumbersProps) => (
  <section>
    <div class={styles['numbers']}>
      <PushButton onPress={props.onBrowseRooms}>Rooms</PushButton>
      <span>
        <b>Badges {props.shown.badgeCount}</b>
        <Show when={props.shown.badgeRank}>{(rank) => <> (#{rank()})</>}</Show>
      </span>
      <b>Level {props.shown.level}</b>
    </div>
    <Show when={props.shown.rarityCounts.length > 0}>
      <ul class={styles['rarities']}>
        <For each={props.shown.rarityCounts}>
          {({ badgeCount, rarity }) => (
            <li>
              {badgeCount} {rarity}
            </li>
          )}
        </For>
      </ul>
    </Show>
  </section>
);
