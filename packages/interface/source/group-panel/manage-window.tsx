import type { GroupManagement } from '@volt/world';
import { createSignal, Loading, onCleanup, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GROUP_WINDOW_RULES } from '../group-form/group-form-heading.tsx';
import type { GroupFormPage } from '../group-form/group-form-page.ts';
import styles from '../group-form/group-window.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { Panel } from '../panel/panel.tsx';
import { ManagedGroupForm } from './managed-group-form.tsx';
import type { OpenGroupProps } from './group-panel-props.ts';

interface ManageWindowProps extends OpenGroupProps {
  readonly onOpenMembers: () => void;
  readonly onClose: () => void;
}

export const ManageWindow = (props: ManageWindowProps) => {
  const readText = useWindowTexts();
  const management = followSource(props.controls.groups.groups, (groups) =>
    groups.management?.groupId === props.details.id ? groups.management : undefined,
  );
  const [page, setPage] = createSignal<GroupFormPage>('identity');
  const [draft, setDraft] = createSignal<GroupManagement | undefined>(() => management());
  onSettled(() => props.controls.groups.commands.requestManagement(props.details.id));
  const save = (): void => {
    const changed = draft();
    if (changed && changed !== management()) props.controls.groups.commands.change(changed);
  };
  const choosePage = (chosen: GroupFormPage): void => {
    if (chosen === page()) return;
    save();
    setPage(chosen);
  };
  onCleanup(save);
  return (
    <Panel title={readText('group.window.title')} rules={GROUP_WINDOW_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <Show when={draft()}>
          {(shown) => (
            <Loading>
              <ManagedGroupForm
                controls={props.controls}
                memberCount={props.details.memberCount}
                draft={shown()}
                saved={management() ?? shown()}
                page={page()}
                onChoosePage={choosePage}
                onOpenMembers={props.onOpenMembers}
                onChange={(part) => setDraft({ ...shown(), ...part })}
              />
            </Loading>
          )}
        </Show>
      </div>
    </Panel>
  );
};
