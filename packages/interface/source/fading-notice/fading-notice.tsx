import { Show } from 'solid-js';
import styles from './fading-notice.module.css';

export interface Notice {
  readonly message: string;
  readonly imageUrl?: string;
  readonly onPress?: () => void;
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
          <Show when={shown.imageUrl}>{(imageUrl) => <img src={imageUrl()} alt="" />}</Show>
          <Show when={shown.onPress !== undefined} fallback={shown.message}>
            <button
              class={styles['link']}
              type="button"
              onClick={() => {
                shown.onPress?.();
                props.onFade();
              }}
            >
              {shown.message}
            </button>
          </Show>
        </span>
      )}
    </Show>
  </output>
);
