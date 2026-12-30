import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ArrivalCardProps } from './arrival-card.tsx';

const ArrivalCard = lazy(() => import('./arrival-card.tsx'), { export: 'ArrivalCard' });

export const OpenArrivalCard = (props: ArrivalCardProps) => (
  <LoadedPanel when={props.visit.details !== undefined}>
    <ArrivalCard {...props} />
  </LoadedPanel>
);
