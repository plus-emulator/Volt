import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import type { NavigatorControls } from '../navigator-controls.ts';
import { RoomBasicsFields } from '../room-basics/room-basics-fields.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { RoomDeletion, type RoomDeletionProps } from './room-deletion.tsx';
import styles from './general-page.module.css';
import settingsStyles from './room-settings.module.css';
import type { SettingsPageProps } from './settings-page-props.ts';

interface GeneralPageProps extends SettingsPageProps, RoomDeletionProps {
  readonly navigation: NavigatorControls;
}

const LONGEST_NAME = 60;
const LONGEST_DESCRIPTION = 255;
const LONGEST_TAG = 30;
const TAG_POSITIONS = [0, 1];

export const GeneralPage = (props: GeneralPageProps) => {
  const text = useWindowTexts();
  const typeTag = (position: number, tag: string): void => {
    const tags = TAG_POSITIONS.map((index) => (index === position ? tag : (props.draft.tags[index] ?? '')));
    props.onType({ tags });
  };
  return (
    <div class={[settingsStyles['page'], styles['general']]}>
      <RoomBasicsFields
        basics={props.draft}
        navigator={props.navigation.navigator}
        isClubMember={props.isClubMember}
        longestName={LONGEST_NAME}
        longestDescription={LONGEST_DESCRIPTION}
        descriptionTitle={text('navigator.roomsettings.desc')}
        nameError={props.findError('name')}
        onChange={props.onChange}
        onType={props.onType}
        onLeave={props.onLeave}
      />
      <div class={styles['tags']}>
        <strong>{text('navigator.tags')}</strong>
        <For each={TAG_POSITIONS}>
          {(position) => (
            <TextField
              type="text"
              label={`${text('navigator.tags')} ${position + 1}`}
              hint=""
              text={props.draft.tags[position] ?? ''}
              longestText={LONGEST_TAG}
              onInput={(tag) => typeTag(position, tag)}
              onLeave={props.onLeave}
            />
          )}
        </For>
      </div>
      <CheckField
        title={text('navigator.roomsettings.allow_walk_through')}
        isChecked={props.draft.canWalkThrough}
        onChange={(canWalkThrough) => props.onChange({ canWalkThrough })}
      />
      <RoomDeletion {...props} />
    </div>
  );
};
