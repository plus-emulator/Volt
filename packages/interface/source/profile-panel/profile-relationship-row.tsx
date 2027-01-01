import type { RelationshipSummary } from '@volt/world';
import { Show } from 'solid-js';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import { PlayerFace } from '../player-face/player-face.tsx';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { RELATIONSHIP_TEXT_NAMES } from '../relationship-list/relationship-text-names.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-relationships.module.css';

interface ProfileRelationshipRowProps {
  readonly relationship: keyof typeof RELATIONSHIP_TEXT_NAMES;
  readonly summary: RelationshipSummary | undefined;
  readonly onOpenProfile: (accountId: number) => void;
  readonly onAddFriends: () => void;
}

export const ProfileRelationshipRow = (props: ProfileRelationshipRowProps) => {
  const readText = useWindowTexts();
  const press = (): void => {
    if (props.summary) props.onOpenProfile(props.summary.friendId);
    else props.onAddFriends();
  };
  const describeOthers = (): string => {
    if (!props.summary) return readText('extendedprofile.no.friends.in.this.category');
    const count = props.summary.friendCount - 1;
    const name = RELATIONSHIP_TEXT_NAMES[props.relationship];
    return count > 0 ? readText(`extendedprofile.relstatus.others.${name}`, { count }) : '';
  };
  return (
    <li class={styles['relationship']}>
      <RelationshipIcon relationship={props.relationship} />
      <button class={[styles['friend'], cornerStyles['cut']]} type="button" onClick={press}>
        {props.summary?.friendName ?? readText('extendedprofile.add.friends')}
      </button>
      <Show when={props.summary?.friendFigure}>
        {(figure) => (
          <span class={styles['face']}>
            <PlayerFace figure={figure()} />
          </span>
        )}
      </Show>
      <i class={styles['note']}>{describeOthers()}</i>
    </li>
  );
};
