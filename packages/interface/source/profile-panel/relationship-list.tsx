import type { RelationshipSummary } from '@volt/world';
import { For, Loading, Show } from 'solid-js';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './relationship-list.module.css';

interface RelationshipListProps {
  readonly relationships: readonly RelationshipSummary[];
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const RelationshipList = (props: RelationshipListProps) => (
  <Show when={props.relationships.length > 0}>
    <ul class={styles['relationships']}>
      <For each={props.relationships}>
        {({ friendCount, friendFigure, friendId, friendName, relationship }) => (
          <li>
            <button class={styles['friend']} type="button" onClick={() => props.onOpenProfile(friendId)}>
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
