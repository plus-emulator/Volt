import { createMemo, For, Loading, Show } from 'solid-js';
import type { FigurePainter } from '../figure-controls.ts';
import type { Tailor } from '../figure-panel/tailor.ts';
import { paintCanvas } from '../paint-canvas.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { PlayerStyle } from './create-style.ts';
import styles from './garment-rows.module.css';

const SHOWN_TYPES = ['hr', 'hd', 'ch', 'lg', 'sh'] as const;
const SHOWN_GARMENTS = 5;

interface GarmentRowsProps {
  readonly painter: FigurePainter;
  readonly style: PlayerStyle;
  readonly tailor: Tailor;
}

interface GarmentButtonProps extends GarmentRowsProps {
  readonly type: string;
  readonly garmentId: number;
}

const GarmentButton = (props: GarmentButtonProps) => {
  const isWorn = () => props.style.figure().garmentIds.get(props.type) === props.garmentId;
  const description = createMemo(() =>
    props.tailor.describeGarment(
      props.type,
      props.tailor.chooseGarment(props.style.figure(), props.type, props.garmentId),
    ),
  );
  const image = createMemo(() => props.painter.loadGarmentImage(description()));
  return (
    <button
      class={styles['garment']}
      type="button"
      aria-label={String(props.garmentId)}
      aria-pressed={isWorn() ? 'true' : 'false'}
      data-latest={props.style.latestGarment() === `${props.type}-${props.garmentId}` ? '' : undefined}
      onClick={() => props.style.wear(props.type, props.garmentId)}
    >
      <Loading>
        <Show when={image()} keyed>
          {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} />}
        </Show>
      </Loading>
    </button>
  );
};

export const GarmentRows = (props: GarmentRowsProps) => {
  const readText = useWindowTexts();
  const listGarmentIds = (type: string): readonly number[] =>
    props.tailor
      .listGarments(type, props.style.gender())
      .flatMap(({ id, isClubOnly, starterPlace }) =>
        isClubOnly || starterPlace === undefined ? [] : [{ id, starterPlace }],
      )
      .toSorted((first, second) => first.starterPlace - second.starterPlace)
      .slice(0, SHOWN_GARMENTS)
      .map(({ id }) => id);
  return (
    <For each={SHOWN_TYPES}>
      {(type) => (
        <fieldset class={styles['row']} aria-label={readText(`avatareditor.category.${type}`)}>
          <For each={listGarmentIds(type)}>
            {(garmentId) => (
              <GarmentButton
                type={type}
                garmentId={garmentId}
                painter={props.painter}
                style={props.style}
                tailor={props.tailor}
              />
            )}
          </For>
        </fieldset>
      )}
    </For>
  );
};
