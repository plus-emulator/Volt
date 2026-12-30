import type { GroupInvitationPolicy } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import styles from './invitation-settings.module.css';

interface InvitationSettingsProps {
  readonly controls: GroupControls;
  readonly word: GroupWord;
  readonly onClose: () => void;
}

const POLICY_OPTIONS: readonly SelectOption<GroupInvitationPolicy>[] = [
  { value: 'friends', title: 'All my friends' },
  { value: 'relationships', title: 'Friends with a heart, smile or skull' },
  { value: 'nobody', title: 'Nobody' },
];

const SETTINGS_RULES: WindowRules = { size: [370, 155], place: 'center', margins: [36, 3, 3] };

export const InvitationSettings = (props: InvitationSettingsProps) => {
  const policy = followSource(props.controls.groups, (groups) => groups.invitationPolicy);
  onSettled(props.controls.members.requestInvitationPolicy);
  return (
    <Panel
      title={props.word('groups.settings.title', 'Group invitation settings')}
      rules={SETTINGS_RULES}
      onClose={() => props.onClose()}
    >
      <div class={styles['settings']}>
        <strong class={styles['allow']}>{props.word('groups.settings.allow', 'Who may invite me to groups')}</strong>
        <Show when={policy()}>
          {(chosen) => (
            <SelectField
              look="boxed"
              title={props.word('groups.settings.allow', 'Who may invite me to groups')}
              isTitleHidden
              options={POLICY_OPTIONS}
              value={chosen()}
              onChange={props.controls.members.changeInvitationPolicy}
            />
          )}
        </Show>
        <p class={styles['exception']}>
          {props.word('groups.settings.exception', 'Groups you are already a member of can still invite you.')}
        </p>
      </div>
    </Panel>
  );
};
