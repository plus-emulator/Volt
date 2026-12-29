import { Show } from 'solid-js';
import styles from './fading-notice.module.css';

export interface Notice {
  readonly message: string;
}

interface FadingNoticeProps {
  readonly notice: Notice | undefined;
  readonly onFade: () => void;
}

export const FadingNotice = (props: FadingNoticeProps) => (
  <output>
    <Show when={props.notice} keyed>
      {(shown) => (
        <span class={styles['notice']} onAnimationEnd={() => props.onFade()}>
          {shown.message}
        </span>
      )}
    </Show>
  </output>
);
