import type { GroupInvitationPolicy } from '@volt/world';
import { onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import styles from './invitation-settings.module.css';

interface InvitationSettingsProps {
  readonly controls: GroupControls;
  readonly onClose: () => void;
}

const SETTINGS_RULES: WindowRules = { size: [370, 155], place: 'center', margins: [36, 3, 3] };

export const InvitationSettings = (props: InvitationSettingsProps) => {
  const readText = useWindowTexts();
  const policy = followSource(props.controls.invitations, (invitations) => invitations.policy);
  const isPending = followSource(props.controls.invitations, (invitations) => invitations.isPolicyPending);
  const options = (): readonly SelectOption<GroupInvitationPolicy>[] => [
    { value: 'friends', title: readText('groups.settings.mode.0') },
    { value: 'relationships', title: readText('groups.settings.mode.1') },
    { value: 'nobody', title: readText('groups.settings.mode.2') },
  ];
  onSettled(props.controls.members.requestInvitationPolicy);
  return (
    <Panel title={readText('groups.settings.title')} rules={SETTINGS_RULES} onClose={() => props.onClose()}>
      <div class={styles['settings']}>
        <strong class={styles['allow']}>{readText('groups.settings.allow')}</strong>
        <SelectField
          look="boxed"
          title={readText('groups.settings.allow')}
          isTitleHidden
          options={options()}
          value={policy() ?? 'friends'}
          isDisabled={isPending() || !policy()}
          onChange={props.controls.members.changeInvitationPolicy}
        />
        <p class={styles['exception']}>{readText('groups.settings.exception')}</p>
      </div>
    </Panel>
  );
};
