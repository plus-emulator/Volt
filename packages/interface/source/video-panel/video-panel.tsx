import type { Room, RunningVideo } from '@volt/world';
import { Show, untrack } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { Place, WindowRules } from '../panel/window-rules.ts';
import type { RoomView } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { VideoList } from './video-list.tsx';
import styles from './video-panel.module.css';

interface VideoPanelProps {
  readonly furnitureId: number;
  readonly controls: ContentsControls;
  readonly room: Room;
  readonly view: RoomView;
}

const VIDEO_ID = /^[\w-]+$/;
const PLAYER_ADDRESS = 'https://www.youtube-nocookie.com/embed';
const VIEWER_RULES: WindowRules = {
  size: [738, 356],
  margins: [42, 10, 12],
  resize: { width: [400], height: [350] },
  isRefitted: true,
};
const SCREEN_HEIGHT_SHARE = 0.6;

const locatePlayer = ({ endSeconds, id, startSeconds }: RunningVideo): string => {
  const options = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0' });
  if (startSeconds > 0) options.set('start', String(startSeconds));
  if (endSeconds > 0) options.set('end', String(endSeconds));
  return `${PLAYER_ADDRESS}/${id}?${options.toString()}`;
};

const findPlace = ({ furnitureId, room, view }: VideoPanelProps): Place => {
  const position = room.floorFurniture.get(furnitureId)?.position;
  if (!position) return 'center';
  const point = view.locatePosition(position);
  const shift = view.roomShift();
  return [{ middle: shift.x + point.x }, Math.round(shift.y + point.y - SCREEN_HEIGHT_SHARE * 356)];
};

export const VideoPanel = (props: VideoPanelProps) => {
  loadPanelArt('music');
  const readText = useWindowTexts();
  const { chooseVideo, skipVideo, videoScreen } = props.controls;
  const running = followSource(videoScreen, (screen) => screen.running);
  const videos = followSource(videoScreen, (screen) => screen.videos);
  const rules: WindowRules = { ...VIEWER_RULES, place: untrack(() => findPlace(props)) };
  const player = () => {
    const video = running();
    return video && VIDEO_ID.test(video.id) ? locatePlayer(video) : '';
  };
  return (
    <Panel title="YouTube Display" frame="light" rules={rules} onClose={videoScreen.close}>
      <div class={styles['viewer']}>
        <Show
          when={player()}
          fallback={<p class={styles['player']}>{readText('widget.furni.video_viewer.no_videos')}</p>}
        >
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
        <VideoList
          videos={videos()}
          runningId={running()?.id}
          onChoose={(id) => chooseVideo(props.furnitureId, id)}
          onSkip={(direction) => skipVideo(props.furnitureId, direction)}
        />
      </div>
    </Panel>
  );
};
