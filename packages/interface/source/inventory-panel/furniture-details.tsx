import type { OwnedFurniture } from '@volt/world';
import type { Element as SolidElement } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { StackDetails } from './stack-details.tsx';

interface FurnitureDetailsProps {
  readonly stack: FurnitureStack;
  readonly describe: FurnitureDescriber;
  readonly openPreview: ProductPreviewOpener | undefined;
  readonly children: SolidElement;
}

const describeSeed = (seedRarity: number | undefined): string =>
  seedRarity === undefined ? '' : `Rarity: ${describePlantRarity(seedRarity)}`;

const describeUses = ({ canRecycle, canTrade }: OwnedFurniture): string =>
  `${canTrade ? 'Can' : 'Cannot'} be traded. ${canRecycle ? 'Can' : 'Cannot'} be recycled.`;

const describeFurniture = (furniture: OwnedFurniture): string =>
  [describeSeed(furniture.seedRarity), describeUses(furniture)].filter(Boolean).join('. ');

export const FurnitureDetails = (props: FurnitureDetailsProps) => (
  <StackDetails
    title={props.describe(props.stack.top).title}
    text={describeFurniture(props.stack.top)}
    product={{ ...props.stack.top, variant: props.stack.top.state }}
    groupLook={props.stack.top.groupLook}
    openPreview={props.openPreview}
  >
    {props.children}
  </StackDetails>
);
