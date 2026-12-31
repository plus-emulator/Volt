import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-note.module.css';

interface ClubNoteProps {
  readonly player: Player;
  readonly links: LinkControls;
}

export const ClubNote = (props: ClubNoteProps) => {
  const isClubMember = followSource(props.player, (source) => source.isClubMember);
  const text = useWindowTexts();
  return (
    <footer class={styles['note']}>
      <p class={styles['words']}>
        {text(isClubMember() ? 'hc.has.double_duckets.info' : 'hc.get.double_duckets.info')}
      </p>
      <Show when={!isClubMember()}>
        <LookButton look="thick" isMainAction onPress={() => props.links.follow(`catalog/open/${CLUB_PAGE_LINK}`)}>
          {text('generic.get_hc')}
        </LookButton>
      </Show>
    </footer>
  );
};
