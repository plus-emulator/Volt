import type { Badge } from '@volt/world';
import { createMemo } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './badge-details.module.css';

interface BadgeDetailsProps {
  readonly badge: Badge;
  readonly controls: BadgeControls;
  readonly isWide?: boolean;
}

export const BadgeDetails = (props: BadgeDetailsProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.loadDescriber());
  const description = createMemo(() => describer()(props.badge.code));
  return (
    <span class={styles['details']} data-wide={props.isWide ? '' : undefined}>
      <strong>{description().title}</strong>
      <span class={styles['text']}>{description().text}</span>
      <b class={styles['rarity']} data-rarity={props.badge.rarity}>
        {readText('badge.rarity.badge', { rarity: readText(`badge.rarity.${props.badge.rarity}`) })}
      </b>
      <span class={styles['owners']}>{readText('badge.owner_count', { count: props.badge.ownerCount })}</span>
    </span>
  );
};
