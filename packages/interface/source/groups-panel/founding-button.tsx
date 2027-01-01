import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import etchedStyles from '../etched-box/etched-box.module.css';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './group-navigation.module.css';

interface FoundingButtonProps {
  readonly controls: Pick<HotelControls, 'announcements' | 'groups' | 'links' | 'player'>;
}

export const FoundingButton = (props: FoundingButtonProps) => {
  const readText = useWindowTexts();
  const prepareFounding = (): void => {
    if (props.controls.player.isClubMember) {
      props.controls.groups.commands.prepareFounding();
      return;
    }
    props.controls.links.follow(CLUB_CENTER_LINK);
    props.controls.announcements.commands.add({ kind: 'group', news: { kind: 'clubNeeded' } });
  };
  return (
    <button class={[etchedStyles['box'], styles['choice']]} type="button" onClick={prepareFounding}>
      <ArtIcon name="group-list-founding" title="" />
      <span class={styles['label']}>{readText('groups.create')}</span>
    </button>
  );
};
