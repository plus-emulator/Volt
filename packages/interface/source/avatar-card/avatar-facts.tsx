import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import { CarriedItem } from '../carried-item/carried-item.tsx';
import { isCarrying } from '../follow-carried-item.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { RANKING_LINK } from '../ranking-link.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './avatar-card.module.css';

interface AvatarFactsProps {
  readonly avatar: Avatar;
  readonly controls: Pick<HotelControls, 'announcements' | 'links'>;
}

export const AvatarFacts = (props: AvatarFactsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <Show when={props.avatar.badgeRank}>
        {(rank) => (
          <p class={styles['score']}>
            <button type="button" onClick={() => props.controls.links.follow(RANKING_LINK)}>
              {readText('infostand.text.badges_rank', { rank: `#${rank()}` })}
            </button>
          </p>
        )}
      </Show>
      <p class={styles['score']}>
        {readText('infostand.text.achievement_score')}
        <span>{props.avatar.achievementScore}</span>
      </p>
      <Show when={isCarrying(props.avatar)}>
        <CarriedItem itemId={props.avatar.carriedItemId} controls={props.controls.announcements} />
      </Show>
    </>
  );
};
