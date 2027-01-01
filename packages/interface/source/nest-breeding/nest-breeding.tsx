import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { BabyCard } from './baby-card.tsx';
import { NestAlert } from './nest-alert.tsx';
import { NestWindow } from './nest-window.tsx';

export const NestBreeding = (props: { readonly controls: Pick<HotelControls, 'companions' | 'room'> }) => {
  const { breeding, care } = props.controls.companions;
  const content = followSource(breeding, (source) => source.content);
  loadPanelArt('companions');
  return (
    <>
      <Show when={content().nestQuestion} keyed>
        {(question) => <NestWindow question={question} care={care} />}
      </Show>
      <Show when={content().nestProblem} keyed>
        {(problem) => <NestAlert problem={problem} onClose={care.forgetNestProblem} />}
      </Show>
      <Show when={content().baby} keyed>
        {(baby) => <BabyCard baby={baby} room={props.controls.room} onClose={care.forgetBaby} />}
      </Show>
    </>
  );
};
