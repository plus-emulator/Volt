import type { PlayerProfile } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import type { GroupControls } from '../group-controls.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import styles from './profile-groups.module.css';

interface ProfileGroupBadgesProps {
  readonly groups: PlayerProfile['groups'];
  readonly shownId: number | undefined;
  readonly canChooseFavourite: boolean;
  readonly controls: GroupControls;
  readonly onShow: (groupId: number) => void;
  readonly onFavouriteChanged: () => void;
}

export const ProfileGroupBadges = (props: ProfileGroupBadgesProps) => {
  const changeFavourite = (groupId: number, isFavourite: boolean): void => {
    props.controls.commands.changeFavourite(groupId, isFavourite);
    props.onFavouriteChanged();
  };
  return (
    <ul class={styles['badges']}>
      <For each={props.groups}>
        {(group) => (
          <li class={styles['entry']}>
            <button
              class={styles['badge']}
              type="button"
              aria-label={`Group ${group.name}`}
              aria-pressed={group.id === props.shownId ? 'true' : 'false'}
              onClick={() => props.onShow(group.id)}
            >
              <GroupBadgeImage code={group.badge} loadBadgeImage={props.controls.loadBadgeImage} />
            </button>
            <Show when={props.canChooseFavourite}>
              <ArtButton
                icon={group.isFavourite ? 'profile-favourite-chosen' : 'profile-favourite'}
                title={group.isFavourite ? 'Favourite' : ''}
                label={group.isFavourite ? 'Clear Favorite' : 'Make it a Favorite'}
                onPress={() => changeFavourite(group.id, !group.isFavourite)}
              />
            </Show>
          </li>
        )}
      </For>
    </ul>
  );
};
