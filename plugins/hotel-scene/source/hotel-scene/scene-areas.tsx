import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { AREA_OUTLINES, type AreaOutline } from '../area-outlines.ts';
import type { ShownMoments } from '../find-moments.ts';
import { askCounts, type SceneArea, type StateMessage } from '../generated/messages.ts';
import styles from './hotel-scene.module.css';
import { PointedArea } from './pointed-area.tsx';

interface SceneAreasProps {
  readonly hotel: PluginApi;
  readonly moments: ShownMoments;
  readonly state: StateMessage;
}

interface ShownArea extends SceneArea {
  readonly outline: AreaOutline;
}

const COUNT_MILLISECONDS = 15_000;

const followCounts = (
  { messages, repeat }: PluginApi,
  canCount: () => boolean,
): Accessor<ReadonlyMap<string, number>> => {
  const [counts, setCounts] = createSignal<ReadonlyMap<string, number>>(new Map());
  const ask = async (): Promise<void> => {
    const answer = await messages.ask(askCounts());
    if (answer) setCounts(new Map(answer.areas.map(({ key, users }) => [key, users])));
  };
  createEffect(canCount, (isCounting) => {
    if (!isCounting) return undefined;
    void ask();
    return repeat(COUNT_MILLISECONDS, () => void ask());
  });
  return counts;
};

export const SceneAreas = (props: SceneAreasProps) => {
  const { links, text } = props.hotel;
  const [pointedKey, setPointedKey] = createSignal<string>();
  const areas = createMemo((): readonly ShownArea[] =>
    AREA_OUTLINES.flatMap((outline) => {
      const area = props.state.areas.find(({ key }) => key === outline.key);
      return area ? [{ ...area, outline }] : [];
    }),
  );
  const counts = followCounts(props.hotel, () => props.state.showCounts && areas().length > 0);
  const pointedArea = () => areas().find(({ key }) => key === pointedKey());
  const describeArea = ({ key, label }: SceneArea): string => {
    const name = label || text(key);
    const count = props.state.showCounts ? counts().get(key) : undefined;
    return count === undefined ? name : text('users', { count, name });
  };
  const leave = ({ key }: SceneArea): void => {
    setPointedKey((pointed) => (pointed === key ? undefined : pointed));
  };
  return (
    <>
      <Show when={pointedArea()}>
        {(area) => (
          <PointedArea
            hotel={props.hotel}
            moments={props.moments}
            outline={area().outline}
            title={describeArea(area())}
          />
        )}
      </Show>
      <For each={areas()} keyed={({ key }) => key}>
        {(area) => (
          <button
            class={[styles['frame'], styles['area']]}
            style={{ '--area-outline': area().outline.clipPath }}
            type="button"
            aria-label={describeArea(area())}
            onPointerEnter={() => setPointedKey(area().key)}
            onPointerLeave={() => leave(area())}
            onFocus={({ currentTarget }) => currentTarget.matches(':focus-visible') && setPointedKey(area().key)}
            onBlur={() => leave(area())}
            onClick={() => links.open(`navigator/goto/${area().room}`)}
          />
        )}
      </For>
    </>
  );
};
