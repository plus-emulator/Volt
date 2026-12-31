import { createMemo, Loading, Show } from 'solid-js';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import styles from './furniture-card.module.css';

interface FurnitureTitleProps {
  readonly furniture: SelectedFurniture;
  readonly loadDescriber: BuildingControls['loadDescriber'];
}

export const FurnitureTitle = (props: FurnitureTitleProps) => {
  const describer = createMemo(() => props.loadDescriber());
  return (
    <>
      <Loading fallback="…">{describer()(props.furniture).title}</Loading>
      <Show when={props.furniture.chest?.name}>{(name) => <span class={styles['chestName']}>{name()}</span>}</Show>
    </>
  );
};
