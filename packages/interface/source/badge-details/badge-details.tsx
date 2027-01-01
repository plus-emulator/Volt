import type { Badge } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { listRarityWords } from './list-rarity-words.ts';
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
  const words = () => listRarityWords(props.badge, readText);
  return (
    <span class={styles['details']} data-wide={props.isWide ? '' : undefined}>
      <strong>{description().title}</strong>
      <Show when={description().text}>{(text) => <span class={styles['text']}>{text()}</span>}</Show>
      <b class={[styles['rarity'], cornerStyles['cut']]} data-rarity={props.badge.rarity}>
        {words()[0]}
      </b>
      <Show when={words()[1]}>{(owners) => <span class={styles['owners']}>{owners()}</span>}</Show>
    </span>
  );
};
