import { type Accessor, createContext } from 'solid-js';
import type { Point } from './point.ts';

export const AT_REST: Point = { x: 0, y: 0 };

export const PanelOffset = createContext<Accessor<Point>>(() => AT_REST);
