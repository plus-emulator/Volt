import type { Room, RoomSettingsDraft } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { RoomDeletion } from './room-deletion.tsx';
import styles from './room-panel.module.css';

interface GeneralPageProps {
  readonly navigation: NavigatorControls;
  readonly controls: OwnershipControls;
  readonly room: Room;
  readonly draft: RoomSettingsDraft;
  readonly isClubMember: boolean;
  readonly onChange: (part: Partial<RoomSettingsDraft>) => void;
}

const LONGEST_NAME = 60;
const LONGEST_DESCRIPTION = 255;
const LONGEST_TAG = 30;
const TAG_TITLES = ['First tag', 'Second tag'];

export const GeneralPage = (props: GeneralPageProps) => {
  const changeTag = (position: number, text: string): void => {
    const tags = TAG_TITLES.map((_title, index) => (index === position ? text : (props.draft.tags[index] ?? '')));
    props.onChange({ tags });
  };
  return (
    <>
      <RoomBasicsFields
        basics={props.draft}
        navigator={props.navigation.navigator}
        isClubMember={props.isClubMember}
        longestName={LONGEST_NAME}
        longestDescription={LONGEST_DESCRIPTION}
        onChange={props.onChange}
      />
      <div class={styles['pair']}>
        <For each={TAG_TITLES}>
          {(title, position) => (
            <LabelledField title={title}>
              <TextField
                type="text"
                label={title}
                text={props.draft.tags[position()] ?? ''}
                longestText={LONGEST_TAG}
                onInput={(text) => changeTag(position(), text.replaceAll(',', ''))}
              />
            </LabelledField>
          )}
        </For>
      </div>
      <CheckField
        title="Avatars can walk through each other"
        isChecked={props.draft.canWalkThrough}
        onChange={(canWalkThrough) => props.onChange({ canWalkThrough })}
      />
      <RoomDeletion room={props.room} roomName={props.draft.name} onDelete={props.controls.deleteRoom} />
    </>
  );
};
