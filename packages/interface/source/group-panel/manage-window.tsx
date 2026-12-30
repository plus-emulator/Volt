import type { GroupManagement } from '@volt/world';
import { createSignal, Loading, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GROUP_WINDOW_RULES } from '../group-form/group-form-heading.tsx';
import type { GroupFormPage } from '../group-form/group-form-page.ts';
import styles from '../group-form/group-window.module.css';
import type { GroupWord } from '../group-words/group-words.ts';
import { Panel } from '../panel/panel.tsx';
import { ManagedGroupForm } from './managed-group-form.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';

interface ManageWindowProps extends GroupPanelProps {
  readonly word: GroupWord;
  readonly onOpenMembers: () => void;
  readonly onClose: () => void;
}

export const ManageWindow = (props: ManageWindowProps) => {
  const management = followSource(props.controls.openGroup, (openGroup) => openGroup.management);
  const [page, setPage] = createSignal<GroupFormPage>('identity');
  const [draft, setDraft] = createSignal<GroupManagement | undefined>(() => management());
  onSettled(() => props.controls.commands.requestManagement(props.details.id));
  const save = (): void => {
    const changed = draft();
    if (changed && changed !== management()) props.controls.commands.change(changed);
  };
  const choosePage = (chosen: GroupFormPage): void => {
    if (chosen === page()) return;
    save();
    setPage(chosen);
  };
  const close = (): void => {
    save();
    props.onClose();
  };
  return (
    <Panel title={props.word('group.window.title', 'Habbo Groups')} rules={GROUP_WINDOW_RULES} onClose={close}>
      <div class={styles['window']}>
        <Show when={draft()}>
          {(shown) => (
            <Loading>
              <ManagedGroupForm
                {...props}
                draft={shown()}
                page={page()}
                onChoosePage={choosePage}
                onChange={(part) => setDraft({ ...shown(), ...part })}
              />
            </Loading>
          )}
        </Show>
      </div>
    </Panel>
  );
};
