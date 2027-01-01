import type { GroupDetails, PlayerProfile } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { followGroupDetails } from '../follow-group-details.ts';
import type { HotelControls } from '../hotel-controls.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import { StyledText } from '../styled-text/styled-text.tsx';
import { NoGroups } from './no-groups.tsx';
import { ProfileGroupBadges } from './profile-group-badges.tsx';
import { ProfileGroupDetails } from './profile-group-details.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-groups.module.css';

interface ProfileGroupsProps {
  readonly groups: PlayerProfile['groups'];
  readonly isOwnProfile: boolean;
  readonly controls: Pick<HotelControls, 'groups' | 'links' | 'locateImage' | 'navigator' | 'player'>;
  readonly onBrowseGroups: () => void;
}

export const ProfileGroups = (props: ProfileGroupsProps) => {
  const { groups } = props.controls;
  const readText = useWindowTexts();
  const [chosenId, setChosenId] = createSignal<number>();
  const shownId = () => (props.groups.find(({ id }) => id === chosenId()) ?? props.groups[0])?.id;
  const described = followGroupDetails(groups, shownId);
  const details = createMemo<GroupDetails | undefined>((shown) =>
    [described(), shown].find((known) => known?.id === shownId()),
  );
  return (
    <section class={styles['groups']}>
      <div class={styles['column']}>
        <span class={styles['total']}>
          <StyledText name="extendedprofile.groups.count" values={{ count: props.groups.length }} />
        </span>
        <ProfileGroupBadges
          groups={props.groups}
          shownId={shownId()}
          canChooseFavourite={props.isOwnProfile}
          controls={props.controls}
          onShow={setChosenId}
        />
      </div>
      <div class={[styles['details'], cornerStyles['cut']]}>
        <Show
          when={props.groups.length > 0}
          fallback={
            <NoGroups
              isOwnProfile={props.isOwnProfile}
              locateImage={props.controls.locateImage}
              onBrowse={props.onBrowseGroups}
            />
          }
        >
          <Show when={details()} fallback={<p class={styles['loading']}>{readText('generic.loading')}</p>}>
            {(shown) => <ProfileGroupDetails details={shown()} controls={props.controls} />}
          </Show>
        </Show>
      </div>
    </section>
  );
};
