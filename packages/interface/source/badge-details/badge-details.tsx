import type { Badge } from '@volt/world';
import { createMemo } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import styles from './badge-details.module.css';

interface BadgeDetailsProps {
  readonly badge: Badge;
  readonly controls: BadgeControls;
}

export const BadgeDetails = (props: BadgeDetailsProps) => {
  const describer = createMemo(() => props.controls.loadDescriber());
  const description = createMemo(() => describer()(props.badge.code));
  return (
    <span class={styles['details']}>
      <strong>{description().title}</strong>
      <span>{description().text}</span>
      <b class={styles['rarity']} data-rarity={props.badge.rarity}>
        {props.badge.rarity} badge
      </b>
      <span class={styles['owners']}>Owned by {props.badge.ownerCount}</span>
    </span>
  );
};
