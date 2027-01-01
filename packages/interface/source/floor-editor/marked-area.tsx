import type { TileArea } from '@volt/world';
import { createEffect } from 'solid-js';
import styles from './floor-map.module.css';
import { placeTile, type Zoom } from './map-geometry.ts';

interface MarkedAreaProps {
  readonly area: TileArea;
  readonly floorLength: number;
  readonly zoom: Zoom;
}

export const MarkedArea = (props: MarkedAreaProps) => {
  let shape: SVGPolygonElement | undefined;
  const corners = () => {
    const { length, width, x, y } = props.area;
    const corner = (across: number, down: number): string => {
      const { left, top } = placeTile({ x: x + across, y: y + down }, props.floorLength + 1, props.zoom);
      return `${left + 1},${top + 0.5}`;
    };
    return [corner(0, 0), corner(width, 0), corner(width, length), corner(0, length)].join(' ');
  };
  createEffect(corners, () => {
    shape?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  return (
    <svg class={styles['mark']} aria-hidden="true">
      <polygon points={corners()} />
      <polygon
        ref={(element) => {
          shape = element;
        }}
        points={corners()}
      />
    </svg>
  );
};
