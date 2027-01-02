import type { PluginApi } from '@volt/plugin-api';
import { createSignal, For } from 'solid-js';
import type { ShownMoments } from '../find-moments.ts';
import type { Moment } from '../generated/messages.ts';
import { locatePicture } from '../locate-picture.ts';
import styles from './hotel-scene.module.css';

interface LayerProps {
  readonly hotel: PluginApi;
  readonly moment: Moment;
  readonly strength: number;
  readonly onCover: () => void;
  readonly onMissing: () => void;
}

interface SceneLayersProps {
  readonly hotel: PluginApi;
  readonly moments: ShownMoments;
  readonly onMissing: (moment: Moment) => void;
}

const Layer = (props: LayerProps) => {
  const [hasPicture, setHasPicture] = createSignal(false);
  const strength = (): number => (hasPicture() ? props.strength : 0);
  return (
    <div
      class={styles['layer']}
      style={{ '--layer-strength': strength() }}
      data-moment={props.moment}
      onTransitionEnd={() => strength() === 1 && props.onCover()}
    >
      <img
        class={styles['frame']}
        src={locatePicture(props.hotel, props.moment)}
        alt=""
        draggable={false}
        onLoad={() => setHasPicture(true)}
        onError={() => props.onMissing()}
      />
    </div>
  );
};

const stackMoments = (shown: readonly Moment[], { current, next, nextStrength }: ShownMoments): readonly Moment[] => {
  const wanted = nextStrength > 0 && next !== current ? [current, next] : [current];
  const covered = shown.filter((moment) => !wanted.includes(moment));
  const stack = [...covered, ...wanted];
  return stack.length === shown.length && stack.every((moment, place) => moment === shown[place]) ? shown : stack;
};

export const SceneLayers = (props: SceneLayersProps) => {
  const [stack, setStack] = createSignal<readonly Moment[]>((shown = []) => stackMoments(shown, props.moments));
  const uncover = (moment: Moment): void => {
    setStack((shown) => shown.slice(shown.indexOf(moment)));
  };
  return (
    <For each={stack()}>
      {(moment) => (
        <Layer
          hotel={props.hotel}
          moment={moment}
          strength={moment === props.moments.current ? 1 : props.moments.nextStrength}
          onCover={() => uncover(moment)}
          onMissing={() => props.onMissing(moment)}
        />
      )}
    </For>
  );
};
