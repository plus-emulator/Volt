import type { GroupDetails } from '@volt/world';
import { createEffect } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import type { HotelControls } from '../hotel-controls.ts';

interface JoiningProps {
  readonly details: GroupDetails;
  readonly controls: Pick<HotelControls, 'groups'>;
}

export const createJoining = (props: JoiningProps) => {
  const { commands } = props.controls.groups;
  const joining = createConfirmation('');
  createEffect(
    () => props.details,
    () => joining.settle(''),
  );
  return {
    isAsked: (): boolean => joining.stage() === 'waiting',
    join: (): void => joining.send(() => commands.join(props.details.id)),
  };
};
