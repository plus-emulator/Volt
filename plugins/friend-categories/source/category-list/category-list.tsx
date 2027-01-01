import type { PluginApi } from '@volt/plugin-api';
import { createSignal, For, Show } from 'solid-js';
import type { CategoryEditor } from '../category-editor.ts';
import { CategoryRow } from '../category-row/category-row.tsx';
import styles from './category-list.module.css';

interface CategoryListProps {
  readonly editor: CategoryEditor;
  readonly text: PluginApi['text'];
}

export const CategoryList = (props: CategoryListProps) => {
  const [editedId, setEditedId] = createSignal<number>();
  return (
    <>
      <div class={styles['heading']}>
        <strong>{props.text('list')}</strong>
        <Show when={props.editor.answer()}>
          {(answer) => (
            <span class={styles['quiet']}>
              {props.text('count', { count: answer().categories.length, most: answer().mostCategories })}
            </span>
          )}
        </Show>
      </div>
      <ul class={styles['list']}>
        <For
          each={props.editor.answer()?.categories}
          fallback={<li class={styles['quiet']}>{props.editor.answer() && props.text('empty')}</li>}
        >
          {(category) => (
            <CategoryRow
              category={category}
              editor={props.editor}
              isEdited={editedId() === category.id}
              onEdit={setEditedId}
              text={props.text}
            />
          )}
        </For>
      </ul>
    </>
  );
};
