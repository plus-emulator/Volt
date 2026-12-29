import { type Element as SolidElement, Show } from 'solid-js';
import styles from './progress-row.module.css';

interface ProgressRowProps {
  readonly iconUrl?: string;
  readonly title: string;
  readonly text: string;
  readonly note?: string | undefined;
  readonly isAhead?: boolean;
  readonly bar?: SolidElement;
  readonly children?: SolidElement;
}

export const ProgressRow = (props: ProgressRowProps) => (
  <article class={styles['row']}>
    <Show when={props.iconUrl}>
      {(iconUrl) => (
        <span class={styles['frame']}>
          <img
            class={[styles['icon'], props.isAhead && styles['ahead']]}
            src={iconUrl()}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </span>
      )}
    </Show>
    <div class={styles['words']}>
      <strong>{props.title}</strong>
      <span class={styles['text']} title={props.text}>
        {props.text}
      </span>
      <Show when={props.note}>{(note) => <span class={styles['note']}>{note()}</span>}</Show>
      {props.bar}
    </div>
    <div class={styles['aside']}>{props.children}</div>
  </article>
);
