import type { Player } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import etchedStyles from '../etched-box/etched-box.module.css';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './group-navigation.module.css';

export interface FoundingControls {
  readonly controls: GroupControls;
  readonly announcements: AnnouncementControls;
  readonly player: Player;
}

export const FoundingButton = (props: FoundingControls) => {
  const readText = useWindowTexts();
  const prepareFounding = (): void => {
    if (props.player.isClubMember) {
      props.controls.commands.prepareFounding();
      return;
    }
    const { announcements, links } = props.announcements;
    links.follow(CLUB_CENTER_LINK);
    announcements.add({ kind: 'group', news: { kind: 'clubNeeded' } });
  };
  return (
    <button class={[etchedStyles['box'], styles['choice']]} type="button" onClick={prepareFounding}>
      <ArtIcon name="group-list-founding" title="" />
      <span class={styles['label']}>{readText('groups.create')}</span>
    </button>
  );
};
