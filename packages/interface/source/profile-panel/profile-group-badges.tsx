import type { PlayerProfile } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { GroupControls } from '../group-controls.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-group-badges.module.css';

interface ProfileGroupBadgesProps {
  readonly groups: PlayerProfile['groups'];
  readonly shownId: number | undefined;
  readonly canChooseFavourite: boolean;
  readonly controls: GroupControls;
  readonly onShow: (groupId: number) => void;
  readonly onFavouriteChanged: () => void;
}

const CELL_HEIGHT = 60;
const BADGE_WIDTH = 62;
const FAVOURITE_WIDTH = IS_TOUCH ? 42 : 0;

export const ProfileGroupBadges = (props: ProfileGroupBadgesProps) => {
  const readText = useWindowTexts();
  const changeFavourite = (groupId: number, isFavourite: boolean): void => {
    props.controls.commands.changeFavourite(groupId, isFavourite);
    props.onShow(groupId);
    props.onFavouriteChanged();
  };
  return (
    <div class={[styles['badges'], scrollStyles['thin']]}>
      <VirtualGrid
        entries={props.groups}
        cellWidth={props.canChooseFavourite ? BADGE_WIDTH + FAVOURITE_WIDTH : BADGE_WIDTH}
        cellHeight={CELL_HEIGHT}
      >
        {(group) => (
          <div class={styles['entry']}>
            <button
              class={styles['badge']}
              type="button"
              aria-label={`Group ${group().name}`}
              aria-pressed={group().id === props.shownId ? 'true' : 'false'}
              onClick={() => props.onShow(group().id)}
            >
              <img
                src={props.controls.locateImage(
                  `Quests/achievement_${group().id === props.shownId ? 'active' : 'inactive'}.png`,
                )}
                alt=""
              />
              <GroupBadgeImage code={group().badge} />
            </button>
            <Show when={props.canChooseFavourite}>
              <button
                class={styles['favourite']}
                type="button"
                aria-label={readText(group().isFavourite ? 'group.clearfavourite' : 'group.makefavourite')}
                onClick={() => changeFavourite(group().id, !group().isFavourite)}
              >
                <ArtIcon
                  name={group().isFavourite ? 'profile-favourite-chosen' : 'profile-favourite'}
                  title={group().isFavourite ? '★' : '☆'}
                />
              </button>
            </Show>
          </div>
        )}
      </VirtualGrid>
    </div>
  );
};
