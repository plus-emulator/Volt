import type { Room, RunningVideo } from '@volt/world';
import { For, Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './video-card.module.css';

interface VideoCardProps {
  readonly furnitureId: number;
  readonly controls: ContentsControls;
  readonly room: Room;
  readonly view: RoomView;
}

const VIDEO_ID = /^[\w-]+$/;
const PLAYER_ADDRESS = 'https://www.youtube-nocookie.com/embed';

const locatePlayer = ({ endSeconds, id, startSeconds }: RunningVideo): string => {
  const options = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0' });
  if (startSeconds > 0) options.set('start', String(startSeconds));
  if (endSeconds > 0) options.set('end', String(endSeconds));
  return `${PLAYER_ADDRESS}/${id}?${options.toString()}`;
};

export const VideoCard = (props: VideoCardProps) => {
  const { chooseVideo, skipVideo, videoScreen } = props.controls;
  const running = followSource(videoScreen, (screen) => screen.running);
  const videos = followSource(videoScreen, (screen) => screen.videos);
  const position = followSource(props.room, ({ floorFurniture }) => floorFurniture.get(props.furnitureId)?.position);
  const place = () => {
    const spot = position();
    if (!spot) return {};
    const point = props.view.locatePosition(spot);
    const camera = props.view.cameraShift();
    return { '--screen-x': `${camera.x + point.x}px`, '--screen-y': `${camera.y + point.y}px` };
  };
  const player = () => {
    const video = running();
    return video && VIDEO_ID.test(video.id) ? locatePlayer(video) : '';
  };
  return (
    <section class={styles['card']} style={place()} aria-label="Video">
      <Show when={player()} fallback={<p class={styles['player']}>No video is playing.</p>}>
        {(address) => (
          <iframe
            class={styles['player']}
            title="Video player"
            src={address()}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        )}
      </Show>
      <div class={styles['videos']}>
        <For each={videos()}>
          {({ id, title }) => (
            <PushButton isPressed={id === running()?.id} onPress={() => chooseVideo(props.furnitureId, id)}>
              {title}
            </PushButton>
          )}
        </For>
      </div>
      <div class={styles['buttons']}>
        <Show when={videos().length > 0}>
          <PushButton onPress={() => skipVideo(props.furnitureId)}>Another video</PushButton>
        </Show>
        <PushButton onPress={videoScreen.close}>Close</PushButton>
      </div>
    </section>
  );
};
