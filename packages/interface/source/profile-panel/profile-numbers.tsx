import type { PlayerProfile } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import styles from './profile-panel.module.css';

interface ProfileNumbersProps {
  readonly shown: PlayerProfile;
  readonly onBrowseRooms: () => void;
}

export const ProfileNumbers = (props: ProfileNumbersProps) => (
  <section>
    <div class={styles['numbers']}>
      <span class={styles['number']}>
        <ArtIcon name="profile-rooms" title="" />
        <LinkButton onPress={props.onBrowseRooms}>
          <b>Rooms</b>
        </LinkButton>
      </span>
      <span class={styles['number']}>
        <ArtIcon name="profile-badges" title="" />
        Badges {props.shown.badgeCount}
        <Show when={props.shown.badgeRank}>{(rank) => <> (#{rank()})</>}</Show>
      </span>
      <span class={styles['number']}>
        <ArtIcon name="profile-level" title="" />
        Level {props.shown.level}
      </span>
    </div>
    <Show when={props.shown.rarityCounts.length > 0}>
      <ul class={styles['rarities']}>
        <For each={props.shown.rarityCounts} keyed={({ rarity }) => rarity}>
          {(count) => (
            <li>
              {count().badgeCount} {count().rarity}
            </li>
          )}
        </For>
      </ul>
    </Show>
  </section>
);
