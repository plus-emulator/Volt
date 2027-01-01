import type { Badge } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeDetails } from '../badge-details/badge-details.tsx';
import { BadgeNote } from './badge-note.tsx';
import styles from './badge-row.module.css';
import { glowBadge } from './glow-badge.ts';

interface WornBadgeProps {
  readonly badge: Badge;
  readonly controls: BadgeControls;
  readonly isDescribed: boolean;
  readonly onDescribe: (badge: Badge | undefined) => void;
}

export const WornBadge = (props: WornBadgeProps) => {
  let picture: HTMLImageElement | undefined;
  const glow = (): void => {
    if (picture) glowBadge(picture, props.badge.rarity);
  };
  return (
    <button
      class={styles['badge']}
      type="button"
      aria-label={`Badge ${props.badge.code}`}
      data-rarity={props.badge.rarity}
      onPointerEnter={() => {
        props.onDescribe(props.badge);
        glow();
      }}
      onFocus={() => props.onDescribe(props.badge)}
      onBlur={() => props.onDescribe(undefined)}
    >
      <img
        ref={(element) => {
          picture = element;
        }}
        src={props.controls.locateBadge(props.badge.code)}
        alt=""
        decoding="async"
        onLoad={glow}
      />
      <Loading>
        <Show when={props.isDescribed}>
          <BadgeNote>
            <BadgeDetails badge={props.badge} controls={props.controls} />
          </BadgeNote>
        </Show>
      </Loading>
    </button>
  );
};
