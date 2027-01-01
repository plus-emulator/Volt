import { type Announcement, isBlockingAlert, isPlayOnAlert } from '@volt/world';
import { For, Show } from 'solid-js';
import { OpenAlert } from './open-alert.tsx';
import type { HotelControls } from '../hotel-controls.ts';

interface OpenAlertsProps {
  readonly shown: readonly Announcement[];
  readonly controls: Pick<HotelControls, 'announcements' | 'links'>;
}

export const OpenAlerts = (props: OpenAlertsProps) => {
  const { dismiss } = props.controls.announcements.commands;
  return (
    <>
      <For each={props.shown.filter(isPlayOnAlert)} keyed={({ kind }) => kind}>
        {(alert) => <OpenAlert alert={alert()} controls={props.controls} onClose={() => dismiss(alert())} />}
      </For>
      <Show when={props.shown.find(isBlockingAlert)} keyed>
        {(alert) => <OpenAlert alert={alert} controls={props.controls} onClose={() => dismiss(alert)} />}
      </Show>
    </>
  );
};
