import type { StoredFurniture } from '@volt/protocol';
import { findColorVariant, type OwnedFurniture } from '@volt/world';
import { readGroupLook } from './read-group-look.ts';
import { readSeedRarity } from './read-seed-rarity.ts';

type TradedFurniture = Pick<StoredFurniture, 'canStack' | 'category' | 'id' | 'kind' | 'state' | 'typeId'>;

export const readTradedFurniture = ({
  canStack,
  category,
  id,
  kind,
  state,
  typeId,
}: TradedFurniture): OwnedFurniture => ({
  id,
  kind,
  typeId,
  category,
  state: findColorVariant(state.properties) ?? state.value,
  limitedEdition: state.limitedEdition,
  wrapping: 0,
  groupLook: readGroupLook(state),
  seedRarity: readSeedRarity(state),
  rental: undefined,
  canStack,
  canTrade: true,
  canSell: false,
  canRecycle: undefined,
});
