import { type Friend, loadPanelArt, type PluginApi, RadioField } from '@volt/plugin-api';
import { createEffect, Show } from 'solid-js';
import { createCategoryEditor } from '../category-editor.ts';
import { CategoryList } from '../category-list/category-list.tsx';
import { NewCategory } from '../new-category/new-category.tsx';
import styles from './category-panel.module.css';

interface CategoryPanelProps {
  readonly friend: Friend;
  readonly hotel: PluginApi;
}

const NO_CATEGORY = 0;
const UNKNOWN_CATEGORY = -1;

export const CategoryPanel = (props: CategoryPanelProps) => {
  loadPanelArt('help');
  const { text } = props.hotel;
  const editor = createCategoryEditor(props.hotel, () => props.friend.id);
  const options = () => [
    { value: NO_CATEGORY, title: text('none') },
    ...(editor.answer()?.categories ?? []).map(({ id, name }) => ({ value: id, title: name })),
  ];

  createEffect(
    () => props.friend.id,
    () => editor.load(),
  );

  return (
    <div class={styles['categories']}>
      <div class={styles['choice']}>
        <RadioField
          title={text('put', { name: props.friend.name })}
          options={options()}
          value={editor.answer()?.friendCategoryId ?? UNKNOWN_CATEGORY}
          isDisabled={editor.isBusy()}
          onChange={editor.move}
        />
      </div>
      <CategoryList editor={editor} text={text} />
      <NewCategory editor={editor} text={text} />
      <Show when={editor.error()}>
        <p class={styles['error']} role="alert">
          {editor.error()}
        </p>
      </Show>
    </div>
  );
};
