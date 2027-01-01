import type { GroupDetails } from '@volt/world';
import { Show } from 'solid-js';
import { describeDay } from '../describe-time.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { ACCESS_PICTURES } from '../group-panel/join-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ProfileGroupFooter } from './profile-group-footer.tsx';
import { ProfileGroupLinks } from './profile-group-links.tsx';
import styles from './profile-group-details.module.css';

interface ProfileGroupDetailsProps {
  readonly details: GroupDetails;
  readonly people: PeopleControls;
  readonly onEnterRoom: (roomId: number) => void;
}

export const ProfileGroupDetails = (props: ProfileGroupDetailsProps) => {
  const { groups, player } = props.people;
  const readText = useWindowTexts();
  const founding = () => ({
    date: props.details.foundedOn ? describeDay(props.details.foundedOn).replaceAll('/', '-') : '',
    owner: props.details.ownerName,
  });
  return (
    <article class={styles['group']}>
      <span class={styles['logo']}>
        <GroupBadgeImage code={props.details.badge} />
      </span>
      <div class={styles['about']}>
        <div class={styles['name']}>
          <img src={groups.locateImage(ACCESS_PICTURES[props.details.access])} alt="" />
          <Show when={props.details.canMembersDecorate}>
            <img src={groups.locateImage('guilds/group_decorate_icon.png')} alt="" />
          </Show>
          <strong>{props.details.name}</strong>
        </div>
        <small>{readText('group.created', founding())}</small>
        <p class={styles['description']}>{props.details.description}</p>
      </div>
      <ProfileGroupLinks
        details={props.details}
        controls={groups}
        links={props.people.announcements.links}
        player={player}
        onEnterRoom={props.onEnterRoom}
      />
      <ProfileGroupFooter details={props.details} controls={groups} player={player} />
    </article>
  );
};
