import { lazy } from 'solid-js';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from '../panel-names.ts';
import type { HotelControls } from '../hotel-controls.ts';

const FigurePanel = lazy(() => import('../figure-panel/figure-panel.tsx'), { export: 'FigurePanel' });

interface OpenFigureProps {
  readonly controls: Pick<HotelControls, 'effects' | 'figure' | 'links' | 'room'>;
  readonly opening: PanelOpening | undefined;
  readonly onClose: () => void;
}

export const OpenFigure = (props: OpenFigureProps) => (
  <OpenPanel opening={props.opening}>
    {() => {
      const rules = props.controls.figure.loadFigureRules();
      return <FigurePanel controls={props.controls} rules={rules} onClose={props.onClose} />;
    }}
  </OpenPanel>
);
