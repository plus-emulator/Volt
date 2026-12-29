import type { GroupManagement } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import type { GroupControls } from '../group-controls.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupDeletion } from './group-deletion.tsx';
import styles from './group-panel.module.css';
import { GroupRules } from './group-rules.tsx';

interface GroupEditorProps {
  readonly management: GroupManagement;
  readonly controls: GroupControls;
}

export const GroupEditor = (props: GroupEditorProps) => {
  const { commands, openGroup } = props.controls;
  const [draft, setDraft] = createSignal(() => props.management);
  const [notice, setNotice] = createSignal<Notice | undefined>();
  let savedOver: GroupManagement | undefined;
  const change = (part: Partial<GroupManagement>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const save = (): void => {
    savedOver = openGroup.management;
    commands.change(draft());
  };
  onCleanup(
    openGroup.subscribe(() => {
      if (!savedOver || openGroup.management === savedOver) return;
      savedOver = undefined;
      setNotice({ message: 'Saved.' });
    }),
  );
  return (
    <>
      <GroupForm draft={draft()} controls={props.controls} onChange={change}>
        <GroupRules rules={draft()} onChange={change} />
        <GroupDeletion groupName={props.management.name} onDelete={() => commands.delete(props.management.groupId)} />
      </GroupForm>
      <div class={styles['save']}>
        <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
        <PushButton isDisabled={draft().name.trim() === ''} onPress={save}>
          Save
        </PushButton>
      </div>
    </>
  );
};
