import { type Friend, type PluginApi, PushButton, SelectField } from '@volt/plugin-api';
import { createEffect, For, Show } from 'solid-js';
import { createCategoryEditor } from '../category-editor.ts';
import styles from './category-panel.module.css';

interface CategoryPanelProps {
  readonly friend: Friend;
  readonly hotel: PluginApi;
}

const NO_CATEGORY = 0;

export const CategoryPanel = (props: CategoryPanelProps) => {
  const { text } = props.hotel;
  const editor = createCategoryEditor(props.hotel, () => props.friend.id);

  createEffect(
    () => props.friend.id,
    () => editor.load(),
  );

  return (
    <Show when={editor.answer()}>
      {(answer) => (
        <div class={styles['categories']}>
          <SelectField
            title={text('choice', { name: props.friend.name })}
            options={[
              { value: NO_CATEGORY, title: text('none') },
              ...answer().categories.map(({ id, name }) => ({ value: id, title: name })),
            ]}
            value={answer().friendCategoryId}
            onChange={editor.move}
          />
          <ul class={styles['list']}>
            <For each={answer().categories}>
              {(category) => (
                <li class={styles['category']}>
                  <span class={styles['name']}>{category.name}</span>
                  <PushButton onPress={() => void editor.rename(category)}>{text('rename')}</PushButton>
                  <PushButton onPress={() => void editor.remove(category)}>{text('remove')}</PushButton>
                </li>
              )}
            </For>
          </ul>
          <div class={styles['category']}>
            <span class={styles['name']}>
              {text('count', { count: answer().categories.length, most: answer().mostCategories })}
            </span>
            <PushButton
              isDisabled={answer().categories.length >= answer().mostCategories}
              onPress={() => void editor.add()}
            >
              {text('add')}
            </PushButton>
          </div>
        </div>
      )}
    </Show>
  );
};
