import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { followPickedUp } from './follow-picked-up.ts';
import { OpenFurnitureMenu } from './open-furniture-menu.tsx';

const ContentPanel = lazy(() => import('../content-panel/content-panel.tsx'), { export: 'ContentPanel' });

interface OpenContentProps {
  readonly controls: HotelControls;
  readonly canBuild: boolean;
  readonly onEnterRoom: (roomId: number) => void;
}

export const OpenContent = (props: OpenContentProps) => {
  const { contents, opened } = props.controls.contents;
  const sent = followSource(contents, ({ shown }) => shown);
  const content = () => opened() ?? sent();
  followPickedUp(props.controls);
  return (
    <>
      <OpenFurnitureMenu controls={props.controls} onEnterRoom={props.onEnterRoom} />
      <LoadedPanel when={content()}>{(shown) => <ContentPanel {...props} content={shown()} />}</LoadedPanel>
    </>
  );
};
