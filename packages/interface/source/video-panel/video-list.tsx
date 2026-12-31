import type { SkipDirection, Video } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './video-panel.module.css';

interface VideoListProps {
  readonly videos: readonly Video[];
  readonly runningId: string | undefined;
  readonly onChoose: (id: string) => void;
  readonly onSkip: (direction: SkipDirection) => void;
}

const SKIPS = [
  { direction: 'previous', key: 'widget.furni.video_viewer.tooltip.prev' },
  { direction: 'next', key: 'widget.furni.video_viewer.tooltip.next' },
] as const;

export const VideoList = (props: VideoListProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['side']}>
      <div class={styles['buttons']}>
        <For each={SKIPS}>
          {({ direction, key }) => (
            <LookButton
              look="thick"
              label={readText(key)}
              isDisabled={props.videos.length === 0}
              onPress={() => props.onSkip(direction)}
            >
              <ArtIcon name="video-next" title="" />
            </LookButton>
          )}
        </For>
      </div>
      <h3 class={styles['heading']}>{readText('widget.furni.video_viewer.playlists')}</h3>
      <div class={styles['videos']}>
        <For each={props.videos}>
          {({ id, text, title }) => (
            <button
              class={styles['video']}
              type="button"
              aria-pressed={id === props.runningId ? 'true' : 'false'}
              onClick={() => props.onChoose(id)}
            >
              <strong class={styles['title']}>{title}</strong>
              <Show when={text}>
                <span class={styles['description']}>{text}</span>
              </Show>
            </button>
          )}
        </For>
      </div>
    </div>
  );
};
