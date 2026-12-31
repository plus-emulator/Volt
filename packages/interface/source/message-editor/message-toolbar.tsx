import { createUniqueId, For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './message-editor.module.css';

interface MessageToolbarProps {
  readonly placeholders: readonly string[];
  readonly length: number;
  readonly longest: number;
  readonly lastColor: string;
  readonly onTag: (tag: string, color?: string) => void;
  readonly onInsert: (words: string) => void;
}

interface TextStyle {
  readonly tag: string;
  readonly title: WiredTextKey;
  readonly piece: 'start' | 'middle' | 'end';
}

interface TextColor {
  readonly tag: string;
  readonly title: WiredTextKey;
  readonly swatch: string;
  readonly color: string;
}

const TEXT_STYLES: readonly TextStyle[] = [
  { tag: 'b', title: 'wiredfurni.params.message_editor.bold.tooltip', piece: 'start' },
  { tag: 'i', title: 'wiredfurni.params.message_editor.italic.tooltip', piece: 'middle' },
  { tag: 'u', title: 'wiredfurni.params.message_editor.underline.tooltip', piece: 'end' },
];

const TEXT_COLORS: readonly TextColor[] = [
  { tag: 'red', title: 'wiredfurni.params.message_editor.color.red.tooltip', swatch: '#9c3c3c', color: '#8b1919' },
  {
    tag: 'orange',
    title: 'wiredfurni.params.message_editor.color.orange.tooltip',
    swatch: '#ab581f',
    color: '#9c3b00',
  },
  {
    tag: 'yellow',
    title: 'wiredfurni.params.message_editor.color.yellow.tooltip',
    swatch: '#857426',
    color: '#6f5b00',
  },
  { tag: 'green', title: 'wiredfurni.params.message_editor.color.green.tooltip', swatch: '#269326', color: '#008000' },
  { tag: 'cyan', title: 'wiredfurni.params.message_editor.color.cyan.tooltip', swatch: '#269292', color: '#007f7f' },
  { tag: 'blue', title: 'wiredfurni.params.message_editor.color.blue.tooltip', swatch: '#2667a8', color: '#004c99' },
  {
    tag: 'purple',
    title: 'wiredfurni.params.message_editor.color.purple.tooltip',
    swatch: '#672667',
    color: '#4c004c',
  },
  { tag: 'pink', title: 'wiredfurni.params.message_editor.color.pink.tooltip', swatch: '#ab3674', color: '#9c145b' },
];

const ColorMenu = (props: Pick<MessageToolbarProps, 'lastColor' | 'onTag'>) => {
  const text = useWiredTexts();
  const menuId = createUniqueId();
  return (
    <>
      <button
        class={[styles['tool'], styles['color']]}
        type="button"
        title={text('wiredfurni.params.message_editor.color.tooltip')}
        aria-label={text('wiredfurni.params.message_editor.color.tooltip')}
        popovertarget={menuId}
        style={{ '--color': props.lastColor }}
      >
        A
      </button>
      <div id={menuId} class={[styles['menu'], styles['swatches']]} popover="auto">
        <For each={TEXT_COLORS}>
          {({ color, swatch, tag, title }) => (
            <button
              class={styles['swatch']}
              type="button"
              title={text(title)}
              aria-label={text(title)}
              popovertarget={menuId}
              popovertargetaction="hide"
              style={{ '--color': swatch }}
              onClick={() => props.onTag(tag, color)}
            />
          )}
        </For>
      </div>
    </>
  );
};

const PlaceholderMenu = (props: Pick<MessageToolbarProps, 'onInsert' | 'placeholders'>) => {
  const text = useWiredTexts();
  const menuId = createUniqueId();
  return (
    <>
      <button
        class={[styles['tool'], styles['named']]}
        type="button"
        disabled={props.placeholders.length === 0}
        popovertarget={menuId}
      >
        {text('wiredfurni.params.message_editor.add_placeholder')}
      </button>
      <div id={menuId} class={[styles['menu'], styles['names']]} popover="auto">
        <For each={props.placeholders}>
          {(name) => (
            <button
              class={styles['name']}
              type="button"
              popovertarget={menuId}
              popovertargetaction="hide"
              onClick={() => props.onInsert(`$(${name})`)}
            >
              {name}
            </button>
          )}
        </For>
      </div>
    </>
  );
};

export const MessageToolbar = (props: MessageToolbarProps) => {
  const text = useWiredTexts();
  return (
    <div class={styles['toolbar']}>
      <div class={styles['pieces']}>
        <For each={TEXT_STYLES}>
          {({ piece, tag, title }) => (
            <button
              class={styles['piece']}
              type="button"
              title={text(title)}
              aria-label={text(title)}
              data-piece={piece}
              data-tag={tag}
              onClick={() => props.onTag(tag)}
            >
              {tag.toUpperCase()}
            </button>
          )}
        </For>
      </div>
      <ColorMenu lastColor={props.lastColor} onTag={props.onTag} />
      <div class={styles['inserts']}>
        <span title={text('wiredfurni.params.message_editor.align.tooltip')}>
          <PushButton onPress={() => props.onInsert('[a]')}>
            {text('wiredfurni.params.message_editor.align')}
          </PushButton>
        </span>
        <PlaceholderMenu placeholders={props.placeholders} onInsert={props.onInsert} />
      </div>
      <span class={styles['count']}>{`${props.length}/${props.longest}`}</span>
    </div>
  );
};
