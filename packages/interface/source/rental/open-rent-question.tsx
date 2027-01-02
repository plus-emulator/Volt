import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const RentQuestionPanel = lazy(() => import('./rent-question-panel.tsx'), { export: 'RentQuestionPanel' });

export const OpenRentQuestion = (props: { readonly controls: HotelControls }) => {
  const question = followSource(props.controls.rentals.rentals, (rentals) => rentals.question);
  return (
    <LoadedPanel when={question()} isKeyed>
      {(asked) => <RentQuestionPanel question={asked()} controls={props.controls} />}
    </LoadedPanel>
  );
};
