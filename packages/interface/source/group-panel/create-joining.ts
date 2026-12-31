import type { GroupDetails } from '@volt/world';
import { createSignal } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';

export const createJoining = (
  props: { readonly details: GroupDetails },
  joinGroup: GroupControls['commands']['join'],
) => {
  const [askedDetails, setAskedDetails] = createSignal<GroupDetails>();
  return {
    isAsked: (): boolean => askedDetails() === props.details,
    join: (): void => {
      setAskedDetails(props.details);
      joinGroup(props.details.id);
    },
  };
};
