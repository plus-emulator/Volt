import { For, Show } from 'solid-js';
import styles from './member-browser.module.css';

interface MemberIconProps {
  readonly paths: readonly string[];
  readonly label: string;
  readonly locate: (path: string) => string;
  readonly onPress?: (() => void) | undefined;
}

export const MemberIcon = (props: MemberIconProps) => {
  const pictures = () => <For each={props.paths}>{(path) => <img src={props.locate(path)} alt="" />}</For>;
  return (
    <Show
      when={props.onPress}
      fallback={
        <span class={styles['picture']} title={props.label}>
          {pictures()}
        </span>
      }
    >
      {(press) => (
        <button
          class={styles['picture']}
          type="button"
          title={props.label}
          aria-label={props.label}
          onClick={() => press()()}
        >
          {pictures()}
        </button>
      )}
    </Show>
  );
};
