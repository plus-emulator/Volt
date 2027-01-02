import type { GroupDetails } from '@volt/world';
import { Show } from 'solid-js';
import { describeDay } from '../describe-date.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { ACCESS_PICTURES } from '../group-membership/access-pictures.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ProfileGroupFooter } from './profile-group-footer.tsx';
import { ProfileGroupLinks } from './profile-group-links.tsx';
import styles from './profile-group-details.module.css';

interface ProfileGroupDetailsProps {
  readonly details: GroupDetails;
  readonly controls: Pick<HotelControls, 'groups' | 'links' | 'locateImage' | 'navigator' | 'player'>;
}

export const ProfileGroupDetails = (props: ProfileGroupDetailsProps) => {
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
          <img src={props.controls.locateImage(ACCESS_PICTURES[props.details.access])} alt="" />
          <Show when={props.details.canMembersDecorate}>
            <img src={props.controls.locateImage('guilds/group_decorate_icon.png')} alt="" />
          </Show>
          <strong>{props.details.name}</strong>
        </div>
        <small>{readText('group.created', founding())}</small>
        <p class={styles['description']}>{props.details.description}</p>
      </div>
      <ProfileGroupLinks details={props.details} controls={props.controls} />
      <ProfileGroupFooter details={props.details} controls={props.controls} />
    </article>
  );
};
