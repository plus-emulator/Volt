import type { Player } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import etchedStyles from '../etched-box/etched-box.module.css';
import type { GroupControls } from '../group-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './group-navigation.module.css';

export interface FoundingControls {
  readonly controls: GroupControls;
  readonly announcements: HotelControls;
  readonly player: Player;
}

export const FoundingButton = (props: FoundingControls) => {
  const readText = useWindowTexts();
  const prepareFounding = (): void => {
    if (props.player.isClubMember) {
      props.controls.commands.prepareFounding();
      return;
    }
    const { links } = props.announcements;
    const { commands } = props.announcements.announcements;
    links.follow(CLUB_CENTER_LINK);
    commands.announceClubNeed();
  };
  return (
    <button class={[etchedStyles['box'], styles['choice']]} type="button" onClick={prepareFounding}>
      <ArtIcon name="group-list-founding" title="" />
      <span class={styles['label']}>{readText('groups.create')}</span>
    </button>
  );
};
