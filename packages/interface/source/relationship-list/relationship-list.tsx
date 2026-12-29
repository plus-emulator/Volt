import { createEffect, For, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { ProfileControls } from '../profile-controls.ts';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './relationship-list.module.css';

interface RelationshipListProps {
  readonly accountId: number;
  readonly controls: ProfileControls;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const RelationshipList = (props: RelationshipListProps) => {
  const relationships = followSource(props.controls.profile, (profile) => profile.findRelationships(props.accountId));
  createEffect(
    () => props.accountId,
    (accountId) => props.controls.requestRelationships(accountId),
  );
  return (
    <Show when={relationships().length > 0}>
      <ul class={styles['relationships']}>
        <For each={relationships()}>
          {({ friendCount, friendFigure, friendId, friendName, relationship }) => (
            <li>
              <button class={styles['friend']} type="button" onClick={() => props.controls.open(friendId)}>
                {RELATIONSHIP_SIGNS[relationship]}
                <span class={styles['face']}>
                  <Loading>
                    <SpeakerFace speaker={{ figure: friendFigure, kind: 'player' }} loadPortrait={props.loadPortrait} />
                  </Loading>
                </span>
                <b>{friendName}</b>
                <Show when={friendCount > 1}>and {friendCount - 1} more</Show>
              </button>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
