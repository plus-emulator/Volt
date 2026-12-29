import type { TeamMember } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './team-place.module.css';

interface TeamPlaceProps {
  readonly team: number | undefined;
  readonly member?: Pick<TeamMember, 'figure' | 'name'>;
  readonly isReady?: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const TeamPlace = (props: TeamPlaceProps) => (
  <span class={styles['place']} data-team={props.team} data-ready={props.isReady ? '' : undefined}>
    <span class={styles['square']}>
      <Show when={props.member}>
        {(member) => (
          <Loading>
            <SpeakerFace speaker={{ figure: member().figure, kind: 'player' }} loadPortrait={props.loadPortrait} />
          </Loading>
        )}
      </Show>
    </span>
    <span class={styles['name']}>{props.member?.name}</span>
  </span>
);
