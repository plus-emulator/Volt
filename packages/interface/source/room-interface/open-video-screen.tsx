import type { Room } from '@volt/world';
import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import type { RoomView } from '../room-view.ts';

const VideoCard = lazy(() => import('../video-card/video-card.tsx'), { export: 'VideoCard' });

interface OpenVideoScreenProps {
  readonly controls: ContentsControls;
  readonly room: Room;
  readonly view: RoomView;
}

export const OpenVideoScreen = (props: OpenVideoScreenProps) => {
  const furnitureId = followSource(props.controls.videoScreen, (screen) => screen.furnitureId);
  return (
    <LoadedPanel when={furnitureId()} isKeyed>
      {(shownId) => <VideoCard furnitureId={shownId()} {...props} />}
    </LoadedPanel>
  );
};
