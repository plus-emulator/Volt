import { RELATIONSHIPS } from '@volt/world';
import { For, Loading, Show } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { describeOthers } from '../relationship-list/describe-others.ts';
import { followRelationships } from '../relationship-list/follow-relationships.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './profile-relationships.module.css';

interface ProfileRelationshipsProps {
  readonly accountId: number;
  readonly controls: ProfileControls;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const SHOWN_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const ProfileRelationships = (props: ProfileRelationshipsProps) => {
  const summaries = followRelationships(props.controls, () => props.accountId);
  return (
    <>
      <b>Relationship Status:</b>
      <ul class={styles['relationships']}>
        <For each={SHOWN_RELATIONSHIPS}>
          {(relationship) => {
            const summary = () => summaries().find((entry) => entry.relationship === relationship);
            return (
              <li class={styles['relationship']}>
                <RelationshipIcon relationship={relationship} />
                <Show when={summary()} fallback={<span class={styles['note']}>No friends in this category</span>}>
                  {(shown) => (
                    <>
                      <button
                        class={styles['friend']}
                        type="button"
                        onClick={() => props.controls.open(shown().friendId)}
                      >
                        <b>{shown().friendName}</b>
                        <span class={styles['face']}>
                          <Loading>
                            <SpeakerFace
                              speaker={{ figure: shown().friendFigure, kind: 'player' }}
                              loadPortrait={props.loadPortrait}
                            />
                          </Loading>
                        </span>
                      </button>
                      <span class={styles['note']}>{describeOthers(shown().friendCount)}</span>
                    </>
                  )}
                </Show>
              </li>
            );
          }}
        </For>
      </ul>
    </>
  );
};
