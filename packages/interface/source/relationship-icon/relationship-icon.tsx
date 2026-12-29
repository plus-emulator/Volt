import type { Relationship } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';

export const RelationshipIcon = (props: { readonly relationship: Relationship }) => (
  <ArtIcon name={`relationship-${props.relationship}`} title={RELATIONSHIP_SIGNS[props.relationship]} />
);
