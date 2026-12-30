import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import { ACHIEVEMENTS_LINK } from '../achievements-link.ts';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { isCarrying } from '../follow-carried-item.ts';
import styles from './avatar-card.module.css';
import { RANKING_LINK } from '../ranking-link.ts';
import { CarriedItem } from './carried-item.tsx';

interface AvatarFactsProps {
  readonly avatar: Avatar;
  readonly isOwnAvatar: boolean;
  readonly announcements: AnnouncementControls;
}

export const AvatarFacts = (props: AvatarFactsProps) => (
  <>
    <Show when={props.avatar.badgeRank}>
      {(rank) => (
        <p class={styles['score']}>
          <button type="button" onClick={() => props.announcements.links.follow(RANKING_LINK)}>
            Badge rank: #{rank()}
          </button>
        </p>
      )}
    </Show>
    <p class={styles['score']}>
      <Show when={props.isOwnAvatar} fallback="Achievement score:">
        <button type="button" title="Achievements" onClick={() => props.announcements.links.follow(ACHIEVEMENTS_LINK)}>
          Achievement score:
        </button>
      </Show>
      <span>{props.avatar.achievementScore}</span>
    </p>
    <Show when={isCarrying(props.avatar)}>
      <CarriedItem itemId={props.avatar.carriedItemId} controls={props.announcements} />
    </Show>
  </>
);
