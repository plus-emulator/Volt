import type { Video } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './video-card.module.css';

interface VideoListProps {
  readonly videos: readonly Video[];
  readonly runningId: string | undefined;
  readonly onChoose: (id: string) => void;
  readonly onSkip: () => void;
  readonly onClose: () => void;
}

export const VideoList = (props: VideoListProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['side']}>
      <div class={styles['buttons']}>
        <Show when={props.videos.length > 0}>
          <PushButton label={readText('widget.furni.video_viewer.tooltip.next')} onPress={() => props.onSkip()}>
            <ArtIcon name="video-next" title={readText('widget.furni.video_viewer.tooltip.next')} />
          </PushButton>
        </Show>
        <PushButton onPress={() => props.onClose()}>{readText('generic.close')}</PushButton>
      </div>
      <h3 class={styles['heading']}>{readText('widget.furni.video_viewer.playlists')}</h3>
      <div class={styles['videos']}>
        <For each={props.videos} fallback={<p>{readText('widget.furni.video_viewer.no_videos')}</p>}>
          {({ id, title }) => (
            <IconCell
              title={title}
              label={title}
              isSelected={id === props.runningId}
              onSelect={() => props.onChoose(id)}
            >
              <strong class={styles['title']}>{title}</strong>
            </IconCell>
          )}
        </For>
      </div>
    </div>
  );
};
