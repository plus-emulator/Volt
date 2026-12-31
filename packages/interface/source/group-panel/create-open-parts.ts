import type { MemberFilter, WantedGroupPart } from '@volt/world';
import { createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupPanelProps } from './group-panel-props.ts';

type GroupPart = WantedGroupPart['part'];

export const createOpenParts = (props: GroupPanelProps) => {
  const wantedPart = followSource(props.controls.openGroup, (openGroup) => openGroup.wantedPart);
  const [openParts, setOpenParts] = createSignal<ReadonlySet<GroupPart>>((previous) => {
    const wanted = wantedPart();
    return wanted ? new Set([...(previous ?? []), wanted.part]) : (previous ?? new Set(['summary']));
  });
  return {
    isOpen: (part: GroupPart): boolean => openParts().has(part),
    openPart: (part: 'management' | 'invitation'): void =>
      props.controls.openGroup.wantPart({ groupId: props.details.id, part }),
    openMembers: (filter: MemberFilter): void =>
      props.controls.openGroup.wantPart({ groupId: props.details.id, part: 'members', filter }),
    closePart: (closed: GroupPart): void => {
      const rest = [...openParts()].filter((part) => part !== closed);
      if (rest.length === 0) props.controls.openGroup.close();
      else setOpenParts(new Set(rest));
    },
  };
};
