import type { PlayerProfile } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-numbers.module.css';

interface ProfileNumbersProps {
  readonly shown: PlayerProfile;
  readonly onBrowseRooms: () => void;
  readonly onOpenRanking: () => void;
}

export const ProfileNumbers = (props: ProfileNumbersProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['numbers']}>
      <button class={styles['number']} type="button" onClick={() => props.onBrowseRooms()}>
        <ArtIcon name="profile-rooms" title="" />
        <u>{readText('extendedprofile.rooms')}</u>
      </button>
      <button class={styles['number']} type="button" onClick={() => props.onOpenRanking()}>
        <ArtIcon name="profile-badges" title="" />
        <u>{readText('inventory.badges')}</u>
        <span class={styles['count']}>
          <b>{props.shown.badgeCount}</b>
          <Show when={props.shown.badgeRank}>{(rank) => <span>(#{rank()})</span>}</Show>
        </span>
      </button>
      <span class={styles['number']}>
        <ArtIcon name="profile-level" title="" />
        <u>{readText('generic.level')}</u>
        <b>{props.shown.level}</b>
      </span>
    </section>
  );
};
