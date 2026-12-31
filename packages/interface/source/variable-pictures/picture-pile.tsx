import { createSignal, For } from 'solid-js';
import type { PlacedPicture } from './keep-leaving.ts';
import { ShownPicture } from './shown-picture.tsx';
import styles from './variable-pictures.module.css';

interface PicturePileProps {
  readonly pictures: readonly PlacedPicture[];
  readonly isPointedAt: boolean;
  readonly locateArt: (name: string) => string;
  readonly onLeave: (leavingSince: number) => void;
}

const GAP = 4;

export const PicturePile = (props: PicturePileProps) => {
  const [heights, setHeights] = createSignal<ReadonlyMap<string, number>>(new Map());
  const changeHeight = (changed: string, height: number | undefined): void => {
    setHeights((known) => {
      const present = props.pictures.flatMap(({ name }): readonly (readonly [string, number])[] => {
        const kept = name === changed ? height : known.get(name);
        return kept === undefined ? [] : [[name, kept]];
      });
      return new Map(present);
    });
  };
  const measureBelow = (above: string): number => {
    const position = props.pictures.findIndex(({ name }) => name === above);
    return props.pictures.slice(0, Math.max(0, position)).reduce((total, { name }) => {
      const height = heights().get(name);
      return height === undefined ? total : total + height + GAP;
    }, 0);
  };
  return (
    <div class={styles['pile']}>
      <For each={props.pictures} keyed={({ name }) => name}>
        {(shown) => (
          <ShownPicture
            shown={shown()}
            below={measureBelow(shown().name)}
            isPointedAt={props.isPointedAt}
            locateArt={props.locateArt}
            onChangeHeight={(height) => changeHeight(shown().name, height)}
            onLeave={props.onLeave}
          />
        )}
      </For>
    </div>
  );
};
