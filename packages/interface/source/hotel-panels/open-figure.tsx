import { lazy } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import { OpenedPanel } from './opened-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const FigurePanel = lazy(() => import('../figure-panel/figure-panel.tsx'), { export: 'FigurePanel' });

interface OpenFigureProps {
  readonly controls: FigureControls;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenFigure = (props: OpenFigureProps) => (
  <OpenedPanel opening={props.opening}>
    <FigurePanel controls={props.controls} onClose={props.onClose} />
  </OpenedPanel>
);
