import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { SCREEN_KEYS } from './key-names.ts';
import styles from './screen-keys.module.css';

export const KeyFace = (props: { readonly code: number }) => {
  const key = () => SCREEN_KEYS.get(props.code);
  const title = () => key()?.title ?? String.fromCharCode(props.code);
  return (
    <Show when={key()?.art} fallback={title()}>
      {(art) => (
        <span class={styles['arrow']}>
          <ArtIcon name={art()} title={title()} />
        </span>
      )}
    </Show>
  );
};
