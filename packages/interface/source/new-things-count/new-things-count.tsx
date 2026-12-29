import type { NewThingKind, NewThings } from '@volt/world';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { followSource } from '../follow-source.ts';

interface NewThingsCountProps {
  readonly newThings: NewThings;
  readonly kinds: readonly NewThingKind[];
}

export const NewThingsCount = (props: NewThingsCountProps) => {
  const count = followSource(props.newThings, (newThings) =>
    props.kinds.reduce((total, kind) => total + newThings.findIds(kind).size, 0),
  );
  return <CountBadge count={count()} label="new" />;
};
