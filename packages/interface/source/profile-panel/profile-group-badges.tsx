import type { PlayerProfile } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { GroupControls } from '../group-controls.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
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

export const ProfileGroupBadges = (props: ProfileGroupBadgesProps) => {
  const readText = useWindowTexts();
  const changeFavourite = (groupId: number, isFavourite: boolean): void => {
    props.controls.commands.changeFavourite(groupId, isFavourite);
    props.onShow(groupId);
    props.onFavouriteChanged();
  };
  return (
    <ul class={[styles['badges'], scrollStyles['thin']]}>
      <For each={props.groups} keyed={({ id }) => id}>
        {(group) => (
          <li class={styles['entry']}>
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
          </li>
        )}
      </For>
    </ul>
  );
};
