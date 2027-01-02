import { FigureImage, type PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal, onSettled, Show } from 'solid-js';
import type { Scene } from '../create-scene.ts';
import type { ShownMoments } from '../find-moments.ts';
import styles from './hotel-scene.module.css';
import { SceneAreas } from './scene-areas.tsx';
import { SceneLayers } from './scene-layers.tsx';

interface HotelSceneProps {
  readonly hotel: PluginApi;
  readonly scene: Scene;
  readonly moments: ShownMoments;
}

const TOWER = { width: 310, height: 630 };
const CLOCK_MILLISECONDS = 60_000;

const findPixelSize = ({ height, width }: DOMRectReadOnly): number => {
  const devicePixels = Math.floor(Math.min(width / TOWER.width, height / TOWER.height) * devicePixelRatio);
  return Math.max(1, devicePixels) / devicePixelRatio;
};

const measurePixel = (stage: Accessor<Element | undefined>): Accessor<number> => {
  const [pixelSize, setPixelSize] = createSignal(1);
  onSettled(() => {
    const element = stage();
    const observer = new ResizeObserver(([measured]) => {
      if (measured) setPixelSize(findPixelSize(measured.contentRect));
    });
    if (element) observer.observe(element);
    return () => observer.disconnect();
  });
  return pixelSize;
};

export const HotelScene = (props: HotelSceneProps) => {
  const { locateImage, repeat, state } = props.hotel;
  const [stage, setStage] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });
  const pixelSize = measurePixel(stage);
  onSettled(() => {
    props.scene.readClock();
    return repeat(CLOCK_MILLISECONDS, props.scene.readClock);
  });
  return (
    <div ref={setStage} class={styles['stage']} style={{ '--scene-pixel': `${pixelSize()}px` }}>
      <SceneLayers hotel={props.hotel} moments={props.moments} onMissing={props.scene.noteMissingPicture} />
      <Show when={props.scene.state()}>
        {(hotelState) => <SceneAreas hotel={props.hotel} moments={props.moments} state={hotelState()} />}
      </Show>
      <img class={styles['logo']} src={locateImage('reception/logo.png')} alt="" />
      <Show when={props.scene.state()?.showAvatar && state.player()?.figure}>
        {(figure) => (
          <div class={styles['avatar']} aria-hidden="true">
            <FigureImage avatar={{ kind: 'player', figure: figure() }} />
          </div>
        )}
      </Show>
    </div>
  );
};
