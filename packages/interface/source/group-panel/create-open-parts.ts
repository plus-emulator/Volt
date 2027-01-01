import type { MemberFilter } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import type { WantedGroupPart } from '../group-controls.ts';
import type { OpenGroupProps } from './group-panel-props.ts';

type GroupPart = WantedGroupPart['part'];

export const createOpenParts = (props: OpenGroupProps) => {
  const { close, openPart, wanted } = props.controls.groups.windows;
  const groupId = createMemo(() => props.details.id);
  const [openParts, setOpenParts] = createSignal<ReadonlySet<GroupPart>>((previous = new Set()) => {
    const part = wanted();
    return part?.groupId === groupId() ? new Set([...previous, part.part]) : previous;
  });
  return {
    isOpen: (part: GroupPart): boolean => openParts().has(part),
    openPart: (part: 'management' | 'invitation'): void => openPart({ groupId: groupId(), part }),
    openMembers: (filter: MemberFilter): void => openPart({ groupId: groupId(), part: 'members', filter }),
    closePart: (closed: GroupPart): void => {
      const rest = [...openParts()].filter((part) => part !== closed);
      if (rest.length === 0) close();
      else setOpenParts(new Set(rest));
    },
  };
};
