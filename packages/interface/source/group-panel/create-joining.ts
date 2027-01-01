import type { GroupDetails } from '@volt/world';
import { createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

interface JoiningProps {
  readonly details: GroupDetails;
  readonly controls: Pick<GroupControls, 'commands' | 'groups'>;
}

export const createJoining = (props: JoiningProps) => {
  const { commands, groups } = props.controls;
  const refusalCount = followSource(groups, (source) => source.joiningRefusalCount);
  const [asked, setAsked] = createSignal<{ readonly details: GroupDetails; readonly refusalCount: number }>();
  return {
    isAsked: (): boolean => asked()?.details === props.details && asked()?.refusalCount === refusalCount(),
    join: (): void => {
      setAsked({ details: props.details, refusalCount: groups.joiningRefusalCount });
      commands.join(props.details.id);
    },
  };
};
