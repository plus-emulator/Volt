import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './notice-box.module.css';

export interface NoticeDescription {
  readonly message: string;
  readonly imageUrl?: string;
  readonly figure?: string;
  readonly onPress?: () => void;
}

interface NoticeBoxProps {
  readonly notice: NoticeDescription;
  readonly showFace: (figure: string) => SolidElement;
  readonly onFade: () => void;
}

export const NoticeBox = (props: NoticeBoxProps) => {
  const [isLeaving, setIsLeaving] = createSignal(false);
  loadPanelArt('notices');
  return (
    <output>
      <button
        class={styles['notice']}
        type="button"
        data-look={props.notice.figure === undefined ? undefined : 'friend'}
        data-leaving={isLeaving() ? '' : undefined}
        onClick={() => {
          props.notice.onPress?.();
          setIsLeaving(true);
        }}
        onAnimationEnd={() => props.onFade()}
      >
        <Show
          when={props.notice.figure}
          fallback={
            <span class={styles['picture']}>
              <Show when={props.notice.imageUrl} fallback={<ArtIcon name="notice" title="" />}>
                {(imageUrl) => <img src={imageUrl()} alt="" />}
              </Show>
            </span>
          }
        >
          {(figure) => <span class={styles['face']}>{props.showFace(figure())}</span>}
        </Show>
        {props.notice.message}
      </button>
    </output>
  );
};
