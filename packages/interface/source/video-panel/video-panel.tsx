import { findFurniturePermissions, type Player, type Room, type RunningVideo } from '@volt/world';
import { createEffect, createMemo, Show, untrack } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { VideoList } from './video-list.tsx';
import styles from './video-panel.module.css';

interface VideoPanelProps {
  readonly furnitureId: number;
  readonly controls: ContentsControls;
  readonly player: Player;
  readonly room: Room;
  readonly onClose: () => void;
}

const VIDEO_ID = /^[\w-]+$/;
const PLAYER_ADDRESS = 'https://www.youtube-nocookie.com/embed';
const VIEWER_RULES: WindowRules = {
  size: [738, 356],
  place: 'center',
  margins: [42, 10, 12],
  resize: { width: [400], height: [350] },
  isRefitted: true,
};
const WATCHER_RULES: WindowRules = { ...VIEWER_RULES, size: [488, 356] };

const locatePlayer = ({ endSeconds, id, startSeconds }: RunningVideo): string => {
  const options = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0' });
  if (startSeconds > 0) options.set('start', String(startSeconds));
  if (endSeconds > 0) options.set('end', String(endSeconds));
  return `${PLAYER_ADDRESS}/${id}?${options.toString()}`;
};

const VideoPlayer = (props: { readonly video: RunningVideo | undefined }) => {
  const readText = useWindowTexts();
  return (
    <Show
      when={props.video && VIDEO_ID.test(props.video.id) && locatePlayer(props.video)}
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
  );
};

export const VideoPanel = (props: VideoPanelProps) => {
  loadPanelArt('music');
  const { commands, videoScreen } = props.controls;
  const running = followSource(videoScreen, (screen) => screen.running);
  const videos = followSource(videoScreen, (screen) => screen.videos);
  const furniture = followSource(props.room, ({ floorFurniture }) => floorFurniture.get(props.furnitureId));
  const canChoose = createMemo(() => {
    const screen = furniture();
    return screen !== undefined && findFurniturePermissions(props.room, props.player, screen).canCollect;
  });
  createEffect(
    () => furniture() === undefined,
    (isGone) => {
      if (isGone) props.onClose();
    },
  );
  const rules = untrack(canChoose) ? VIEWER_RULES : WATCHER_RULES;
  return (
    <Panel title="YouTube Display" frame="light" rules={rules} onClose={props.onClose}>
      <div class={styles['window']}>
        <div class={styles['viewer']}>
          <VideoPlayer video={running()} />
          <Show when={canChoose()}>
            <VideoList
              videos={videos()}
              runningId={running()?.id}
              onChoose={(id) => commands.chooseVideo(props.furnitureId, id)}
              onSkip={(direction) => commands.skipVideo(props.furnitureId, direction)}
            />
          </Show>
        </div>
      </div>
    </Panel>
  );
};
