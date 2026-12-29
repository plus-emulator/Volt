import { type Element as SolidElement, Show } from 'solid-js';
import styles from './fading-notice.module.css';

export interface Notice {
  readonly message: string;
  readonly imageUrl?: string;
  readonly figure?: string;
  readonly onPress?: () => void;
}

interface FadingNoticeProps {
  readonly notice: Notice | undefined;
  readonly isOverRoom?: boolean;
  readonly showFace?: (figure: string) => SolidElement;
  readonly onFade: () => void;
}

export const FadingNotice = (props: FadingNoticeProps) => (
  <output>
    <Show when={props.notice} keyed>
      {(shown) => (
        <span
          class={styles['notice']}
          data-look={shown.figure && props.showFace ? 'friend' : props.isOverRoom && 'room'}
          onAnimationEnd={() => props.onFade()}
        >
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
          <Show when={shown.figure !== undefined && props.showFace}>
            {(showFace) => <span class={styles['face']}>{showFace()(shown.figure ?? '')}</span>}
          </Show>
        </span>
      )}
    </Show>
  </output>
);
