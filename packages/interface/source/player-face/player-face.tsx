import { createMemo, Loading } from 'solid-js';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import type { RoomView } from '../room-view.ts';

interface PlayerFaceProps {
  readonly figure: string;
  readonly loadPortrait: RoomView['loadPortrait'];
}

const PaintedFace = (props: PlayerFaceProps) => {
  const figure = createMemo(() => props.figure);
  const portrait = createMemo(() => props.loadPortrait({ kind: 'player', figure: figure() }));
  return <PaintedImage image={portrait()?.face} />;
};

export const PlayerFace = (props: PlayerFaceProps) => (
  <Loading>
    <PaintedFace figure={props.figure} loadPortrait={props.loadPortrait} />
  </Loading>
);
