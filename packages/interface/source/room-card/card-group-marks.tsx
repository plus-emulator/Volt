import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followGroupDetails } from '../follow-group-details.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './card-group-marks.module.css';

const ACCESS_ICONS = { open: 0, request: 1, closed: 2 } as const;

interface CardGroupMarksProps {
  readonly groupId: number;
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage'>;
}

export const CardGroupMarks = (props: CardGroupMarksProps) => {
  loadPanelArt('groups');
  const { locateImage } = props.controls;
  const details = followGroupDetails(props.controls.groups, () => props.groupId);
  return (
    <Show when={details()}>
      {(group) => (
        <span class={styles['marks']}>
          <Show when={group().role === 'owner'}>
            <ArtIcon name="group-list-owned" title="" />
          </Show>
          <Show when={group().role === 'administrator'}>
            <ArtIcon name="group-list-administered" title="" />
          </Show>
          <img
            class={styles['access']}
            src={locateImage(`guilds/grouptype_icon_${ACCESS_ICONS[group().access]}.png`)}
            alt=""
          />
          <Show when={group().canMembersDecorate}>
            <img class={styles['decorate']} src={locateImage('guilds/group_decorate_icon.png')} alt="" />
          </Show>
        </span>
      )}
    </Show>
  );
};
