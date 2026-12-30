import type { BadgeKit, NewGroup, Player } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { followSource } from '../follow-source.ts';
import { ColorBox, DraftBadgeBox } from '../group-form/group-look-boxes.tsx';
import windowStyles from '../group-form/group-window.module.css';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import type { LinkControls } from '../link-controls.ts';
import type { TextReader } from '../window-texts.tsx';
import styles from './founding-summary.module.css';

interface FoundingSummaryProps {
  readonly badgeKit: BadgeKit;
  readonly draft: NewGroup;
  readonly word: TextReader;
  readonly player: Player;
  readonly links: LinkControls;
}

export const FoundingSummary = (props: FoundingSummaryProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  return (
    <>
      <strong class={styles['name']}>{props.draft.name}</strong>
      <p class={styles['text']}>
        {readTextPieces(props.word('group.create.confirm.info'))
          .map(({ text }) => text)
          .join('')}
      </p>
      <b class={[windowStyles['boxTitle'], styles['badgeTitle']]}>{props.word('group.create.confirm.guildbadge')}</b>
      <span class={styles['badge']}>
        <DraftBadgeBox badgeKit={props.badgeKit} draft={props.draft} />
      </span>
      <b class={[windowStyles['boxTitle'], styles['colorTitle']]}>{props.word('group.create.confirm.guildcolors')}</b>
      <span class={styles['colors']}>
        <ColorBox badgeKit={props.badgeKit} draft={props.draft} />
      </span>
      <Show when={!isClubMember()}>
        <button
          type="button"
          class={styles['club']}
          onClick={() => props.links.follow(`catalog/open/${CLUB_PAGE_LINK}`)}
        >
          <ArtIcon name="group-club" title="" />
          <b>{props.word('group.create.confirm.viprequired')}</b>
          <span>{props.word('group.create.confirm.getvip')}</span>
        </button>
      </Show>
    </>
  );
};
