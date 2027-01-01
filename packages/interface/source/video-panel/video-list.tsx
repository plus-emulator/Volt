import type { SkipDirection, Video } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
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

const LIKELY_ROW_HEIGHT = 43;

export const VideoList = (props: VideoListProps) => {
  const readText = useWindowTexts();
  const hasChosen = () => props.videos.some(({ id }) => id === props.runningId);
  return (
    <div class={styles['side']}>
      <div class={styles['buttons']}>
        <For each={SKIPS}>
          {({ direction, key }) => (
            <LookButton
              look="thick"
              label={readText(key)}
              isDisabled={!hasChosen()}
              onPress={() => props.onSkip(direction)}
            >
              <ArtIcon name="video-next" title="" />
            </LookButton>
          )}
        </For>
      </div>
      <h3 class={styles['heading']}>{readText('widget.furni.video_viewer.playlists')}</h3>
      <div class={styles['videos']}>
        <VirtualList
          count={props.videos.length}
          firstPosition={0}
          likelyRowHeight={LIKELY_ROW_HEIGHT}
          isLastRowOwn={false}
          keyOf={(position) => props.videos[position]?.id}
        >
          {(position) => (
            <Show when={props.videos[position]}>
              {(video) => (
                <button
                  class={styles['video']}
                  type="button"
                  aria-pressed={video().id === props.runningId ? 'true' : 'false'}
                  onClick={() => props.onChoose(video().id === props.runningId ? '' : video().id)}
                >
                  <strong class={styles['title']}>{video().title}</strong>
                  <span class={styles['description']}>{video().text}</span>
                </button>
              )}
            </Show>
          )}
        </VirtualList>
      </div>
    </div>
  );
};
