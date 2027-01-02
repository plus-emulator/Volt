import { For } from 'solid-js';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { followSource } from '../follow-source.ts';

export const NO_PLACE = {};

interface PlacedPartsProps<Place extends object> {
  readonly parts: ContributionList<PlacedPart<Place>>;
  readonly place: Place;
}

export const PlacedParts = <Place extends object>(props: PlacedPartsProps<Place>) => {
  const parts = followSource(props.parts, ({ entries }) => entries);
  return <For each={parts()}>{({ component: Part }) => <Part {...props.place} />}</For>;
};
