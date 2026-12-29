import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { isCarrying } from '../follow-carried-item.ts';
import styles from './avatar-card.module.css';
import { CarriedItem } from './carried-item.tsx';

interface AvatarFactsProps {
  readonly avatar: Avatar;
  readonly announcements: AnnouncementControls;
}

export const AvatarFacts = (props: AvatarFactsProps) => (
  <>
    <p class={styles['score']}>
      Achievement score: <span>{props.avatar.achievementScore}</span>
    </p>
    <Show when={props.avatar.badgeRank}>
      {(rank) => (
        <p class={styles['score']}>
          Badge rank: <span>#{rank()}</span>
        </p>
      )}
    </Show>
    <Show when={isCarrying(props.avatar)}>
      <CarriedItem itemId={props.avatar.carriedItemId} controls={props.announcements} />
    </Show>
  </>
);
