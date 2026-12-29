import type { GroupManagement } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import type { GroupControls } from '../group-controls.ts';
import { GroupFormHeading } from '../group-form/group-form-heading.tsx';
import type { GroupFormPage } from '../group-form/group-form-page.ts';
import { GroupForm } from '../group-form/group-form.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import styles from './group-panel.module.css';
import { GroupRules } from './group-rules.tsx';

interface GroupEditorProps {
  readonly management: GroupManagement;
  readonly controls: GroupControls;
}

const TABS: readonly { readonly value: GroupFormPage; readonly title: string }[] = [
  { value: 'identity', title: 'Identity' },
  { value: 'badge', title: 'Badge' },
  { value: 'colors', title: 'Colors' },
  { value: 'final', title: 'Settings' },
];
const HEADINGS: Readonly<Record<GroupFormPage, { readonly title: string; readonly text: string }>> = {
  identity: { title: 'Group Identity', text: 'Modify your Group identity' },
  badge: { title: 'Group Badge', text: 'Redesign your Group Badge' },
  colors: { title: 'Group Colors', text: 'Select new Group colors' },
  final: { title: 'Group Settings', text: 'Modify who can join and decorate' },
};

export const GroupEditor = (props: GroupEditorProps) => {
  const { commands, openGroup } = props.controls;
  const [page, setPage] = createSignal<GroupFormPage>('identity');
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
      <GroupFormHeading {...HEADINGS[page()]}>
        <TabBar tabs={TABS} chosen={page()} onChoose={setPage} />
      </GroupFormHeading>
      <GroupForm draft={draft()} page={page()} controls={props.controls} onChange={change}>
        <GroupRules rules={draft()} onChange={change} />
      </GroupForm>
      <div class={styles['save']}>
        <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
        <PushButton isMainAction isDisabled={draft().name.trim() === ''} onPress={save}>
          Save
        </PushButton>
      </div>
    </>
  );
};
