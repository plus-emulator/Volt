import type { VideoContent } from '@volt/world';
import { For, Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './video-panel.module.css';

interface VideoPanelProps {
  readonly video: VideoContent;
  readonly controls: ContentsControls;
}

const VIDEO_ID = /^[\w-]+$/;
const PLAYER_ADDRESS = 'https://www.youtube-nocookie.com/embed';

export const VideoPanel = (props: VideoPanelProps) => {
  const { chooseVideo, contents, skipVideo } = props.controls;
  const videoId = () => (VIDEO_ID.test(props.video.videoId) ? props.video.videoId : '');
  return (
    <Panel title="Video" onClose={contents.close}>
      <div class={styles['video']}>
        <Show when={videoId()} fallback={<p class={styles['screen']}>No video is playing.</p>}>
          {(shownId) => (
            <iframe
              class={styles['screen']}
              title="Video player"
              src={`${PLAYER_ADDRESS}/${shownId()}?autoplay=1`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation"
            />
          )}
        </Show>
        <Show when={props.video.videos.length > 0}>
          <div class={styles['videos']}>
            <For each={props.video.videos}>
              {({ id, title }) => (
                <PushButton
                  isPressed={id === props.video.videoId}
                  onPress={() => chooseVideo(props.video.furnitureId, id)}
                >
                  {title}
                </PushButton>
              )}
            </For>
          </div>
          <PushButton onPress={() => skipVideo(props.video.furnitureId)}>Next video</PushButton>
        </Show>
      </div>
    </Panel>
  );
};
