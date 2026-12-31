import { createEffect, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './card-group-marks.module.css';

const ACCESS_ICONS = { open: 0, request: 1, closed: 2 } as const;

interface CardGroupMarksProps {
  readonly groupId: number;
  readonly controls: GroupControls;
}

export const CardGroupMarks = (props: CardGroupMarksProps) => {
  loadPanelArt('groups');
  const { commands, groups, locateImage } = props.controls;
  const described = followSource(groups, (source) => source.described);
  const details = () => (described()?.id === props.groupId ? described() : undefined);
  createEffect(() => props.groupId, commands.describe);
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
