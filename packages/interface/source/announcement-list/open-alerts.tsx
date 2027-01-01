import { type Announcement, isBlockingAlert, isPlayOnAlert } from '@volt/world';
import { For, Show } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { OpenAlert } from './open-alert.tsx';

interface OpenAlertsProps {
  readonly shown: readonly Announcement[];
  readonly controls: AnnouncementControls;
}

export const OpenAlerts = (props: OpenAlertsProps) => {
  const { dismiss } = props.controls.announcements;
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
