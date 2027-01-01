import { isRoomOwner } from '@volt/world';
import { lazy } from 'solid-js';
import type { EventCardProps } from '../event-card/event-card.tsx';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const EventCard = lazy(() => import('../event-card/event-card.tsx'), { export: 'EventCard' });

export const OpenEvent = (props: EventCardProps) => {
  const isInside = followSource(props.controls.room, ({ visit }) => visit.phase === 'inside');
  const isOwner = followSource(props.controls.room, isRoomOwner);
  const hasEvent = followSource(props.controls.roomEvents.roomEvents, ({ running }) => running !== undefined);
  return (
    <LoadedPanel when={isInside() && (isOwner() || hasEvent())}>
      <EventCard {...props} />
    </LoadedPanel>
  );
};
