import { LookButton, type PluginApi, TextField } from '@volt/plugin-api';
import { createSignal, Show, untrack } from 'solid-js';
import type { CategoryEditor } from '../category-editor.ts';
import type { CategoryView } from '../generated/messages.ts';
import styles from './category-row.module.css';

interface EditedNameProps {
  readonly category: CategoryView;
  readonly editor: CategoryEditor;
  readonly onEdit: (categoryId: number | undefined) => void;
  readonly text: PluginApi['text'];
}

interface CategoryRowProps extends EditedNameProps {
  readonly isEdited: boolean;
}

const EditedName = (props: EditedNameProps) => {
  const [name, setName] = createSignal(untrack(() => props.category.name));
  const save = async (): Promise<void> => {
    if (await props.editor.rename(props.category.id, name())) props.onEdit(undefined);
  };
  return (
    <>
      <TextField
        type="text"
        label={props.text('rename')}
        hint=""
        text={name()}
        longestText={props.editor.longestName()}
        isFocusedAtOpen
        onInput={setName}
        onEnter={() => void save()}
      />
      <LookButton look="thick" isMainAction isDisabled={props.editor.isBusy()} onPress={() => void save()}>
        {props.text('save')}
      </LookButton>
      <LookButton look="thick" isMainAction isDisabled={props.editor.isBusy()} onPress={() => props.onEdit(undefined)}>
        {props.text('cancel')}
      </LookButton>
    </>
  );
};

export const CategoryRow = (props: CategoryRowProps) => (
  <li class={styles['row']}>
    <Show
      when={props.isEdited}
      fallback={
        <>
          <span class={styles['name']}>{props.category.name}</span>
          <LookButton
            look="thick"
            isMainAction
            isDisabled={props.editor.isBusy()}
            onPress={() => props.onEdit(props.category.id)}
          >
            {props.text('rename')}
          </LookButton>
          <LookButton
            look="danger"
            isDisabled={props.editor.isBusy()}
            onPress={() => void props.editor.remove(props.category)}
          >
            {props.text('remove')}
          </LookButton>
        </>
      }
    >
      <EditedName category={props.category} editor={props.editor} onEdit={props.onEdit} text={props.text} />
    </Show>
  </li>
);
