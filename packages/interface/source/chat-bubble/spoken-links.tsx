import { createMemo, For, Show, useContext } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { readTextPieces } from '../linked-text/read-text-pieces.ts';
import { ChatLinks } from './chat-links.ts';
import styles from './spoken-links.module.css';

const HOTEL_LINK = /^event:./;

export const SpokenLinks = (props: { readonly markup: string }) => {
  const links = useContext(ChatLinks);
  const pieces = createMemo(() => readTextPieces(props.markup));
  return (
    <For each={pieces()}>
      {({ link = '', text }) => (
        <Show when={links && HOTEL_LINK.test(link)} fallback={text}>
          <span class={styles['link']}>
            <LinkButton onPress={() => links?.follow(link)}>{text}</LinkButton>
          </span>
        </Show>
      )}
    </For>
  );
};
