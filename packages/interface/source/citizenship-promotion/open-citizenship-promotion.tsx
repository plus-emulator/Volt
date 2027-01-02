import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { CitizenshipPromotionProps } from './citizenship-promotion.tsx';

const CitizenshipPromotion = lazy(() => import('./citizenship-promotion.tsx'), { export: 'CitizenshipPromotion' });

export const OpenCitizenshipPromotion = (props: CitizenshipPromotionProps) => (
  <LoadedPanel when={props.controls.progress.isCitizenshipPromoted}>
    <CitizenshipPromotion {...props} />
  </LoadedPanel>
);
