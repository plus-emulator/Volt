import type { Relationship, RelationshipSummary } from '@volt/world';
import { Show } from 'solid-js';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { describeOthers } from '../relationship-list/describe-others.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './profile-relationships.module.css';

interface ProfileRelationshipRowProps {
  readonly relationship: Relationship;
  readonly summary: RelationshipSummary | undefined;
  readonly canAddFriends: boolean;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
  readonly onAddFriends: () => void;
}

export const ProfileRelationshipRow = (props: ProfileRelationshipRowProps) => (
  <li class={styles['relationship']}>
    <RelationshipIcon relationship={props.relationship} />
    <Show
      when={props.summary}
      fallback={
        <>
          <Show when={props.canAddFriends}>
            <button class={styles['friend']} type="button" onClick={() => props.onAddFriends()}>
              Add friends
            </button>
          </Show>
          <span class={styles['note']}>No friends in this category</span>
        </>
      }
    >
      {(shown) => (
        <>
          <button class={styles['friend']} type="button" onClick={() => props.onOpenProfile(shown().friendId)}>
            <b>{shown().friendName}</b>
            <span class={styles['face']}>
              <SpeakerFace
                speaker={{ figure: shown().friendFigure, kind: 'player' }}
                loadPortrait={props.loadPortrait}
              />
            </span>
          </button>
          <span class={styles['note']}>{describeOthers(shown().friendCount)}</span>
        </>
      )}
    </Show>
  </li>
);
