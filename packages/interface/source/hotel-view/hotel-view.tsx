import type { RoomRefusal, RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import styles from './hotel-view.module.css';
import { PasswordForm } from './password-form.tsx';

interface HotelViewProps {
  readonly visit: RoomVisit;
  readonly parts: ContributionList<PlacedPart<object>>;
  readonly onEnterRoom: (roomId: number, password: string) => void;
}

const NO_PLACE = {};

const REFUSAL_MESSAGES: Readonly<Record<RoomRefusal, string>> = {
  full: 'This room is full.',
  banned: 'You are banned from this room.',
  blocked: 'The owner of this room has blocked you.',
  denied: 'Nobody opened the door.',
  wrongPassword: 'You need the right password to enter this room.',
};

export const HotelView = (props: HotelViewProps) => (
  <main class={styles['view']}>
    <Show when={props.visit.refusal}>
      {(refusal) => (
        <div class={styles['refusal']} role="alert">
          <p class={styles['message']}>{REFUSAL_MESSAGES[refusal()]}</p>
          <Show when={refusal() === 'wrongPassword'}>
            <PasswordForm onSubmit={(password) => props.onEnterRoom(props.visit.roomId, password)} />
          </Show>
        </div>
      )}
    </Show>
    <PlacedParts parts={props.parts} place={NO_PLACE} />
  </main>
);
