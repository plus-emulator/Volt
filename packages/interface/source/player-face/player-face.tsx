import { createMemo, Loading } from 'solid-js';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import type { RoomView } from '../room-view.ts';

interface PlayerFaceProps {
  readonly figure: string;
  readonly loadPortrait: RoomView['loadPortrait'];
}

export const PlayerFace = (props: PlayerFaceProps) => {
  const figure = createMemo(() => props.figure);
  const portrait = createMemo(() => props.loadPortrait({ kind: 'player', figure: figure() }));
  return (
    <Loading on={figure()}>
      <PaintedImage image={portrait()?.face} />
    </Loading>
  );
};
