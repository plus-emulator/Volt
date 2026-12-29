import { LoadedImage } from '../painted-image/painted-image.tsx';
import type { RoomView } from '../room-view.ts';

interface PlayerFaceProps {
  readonly figure: string;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const PlayerFace = (props: PlayerFaceProps) => (
  <LoadedImage
    source={props.figure}
    load={async (figure) => (await props.loadPortrait({ kind: 'player', figure }))?.face}
  />
);
