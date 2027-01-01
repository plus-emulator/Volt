import { LookButton, type PluginApi, TextField } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import type { CategoryEditor } from '../category-editor.ts';
import styles from './new-category.module.css';

interface NewCategoryProps {
  readonly editor: CategoryEditor;
  readonly text: PluginApi['text'];
}

export const NewCategory = (props: NewCategoryProps) => {
  const [name, setName] = createSignal('');
  const isFull = (): boolean => {
    const answer = props.editor.answer();
    return answer !== undefined && answer.categories.length >= answer.mostCategories;
  };
  const isBlocked = (): boolean => props.editor.isBusy() || isFull() || name().trim() === '';
  const add = async (): Promise<void> => {
    if (!isBlocked() && (await props.editor.add(name()))) setName('');
  };
  return (
    <div class={styles['new']}>
      <TextField
        type="text"
        label={props.text('new')}
        text={name()}
        longestText={props.editor.longestName()}
        onInput={setName}
        onEnter={() => void add()}
      />
      <LookButton look="thick" isMainAction isDisabled={isBlocked()} onPress={() => void add()}>
        {props.text('add')}
      </LookButton>
    </div>
  );
};
