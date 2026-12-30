import { lazy } from 'solid-js';
import type { FigurePanelProps } from '../figure-panel/figure-panel.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelOpening } from './panel-names.ts';

const FigurePanel = lazy(() => import('../figure-panel/figure-panel.tsx'), { export: 'FigurePanel' });

interface OpenFigureProps extends Omit<FigurePanelProps, 'rules'> {
  readonly opening: PanelOpening | undefined;
}

export const OpenFigure = (props: OpenFigureProps) => (
  <OpenPanel opening={props.opening}>
    {() => {
      const rules = props.figure.loadFigureRules();
      return <FigurePanel {...props} rules={rules} />;
    }}
  </OpenPanel>
);
