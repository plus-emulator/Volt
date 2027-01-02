import type {
  Billboard,
  ChestSettings,
  FloorFurniture,
  FurnitureReference,
  GroupLook,
  Inventory,
  OwnedFurniture,
  Rental,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { FurniturePainterLoader } from './furniture-painter.ts';

interface FurnitureDescription {
  readonly title: string;
  readonly searched: string;
  readonly iconUrl: string;
}

export type FurnitureDescriber = (
  furniture: Pick<OwnedFurniture, 'kind' | 'typeId'> & { readonly state?: string; readonly category?: number },
) => FurnitureDescription;

export type FurnitureDescriptionFinder = (
  furniture: Pick<OwnedFurniture, 'kind' | 'typeId'> & { readonly state?: string },
) => string;

export type FurnitureTrait =
  | 'seat'
  | 'bed'
  | 'rug'
  | 'wired'
  | 'credits'
  | 'creditChest'
  | 'clothes'
  | 'petFood'
  | 'window'
  | 'moodLight'
  | 'note'
  | 'painting'
  | 'cannotTrade'
  | 'cannotRecycle'
  | 'canExtendRent'
  | 'canBuyOut'
  | 'collectible';

export type FurnitureClass = 'furnitureType' | 'clothingType' | 'design' | 'environment';

export interface FurnitureClassifier {
  readonly classify: (furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>, by: FurnitureClass) => string;
  readonly nameClass: (by: FurnitureClass, value: string) => string;
}

export type FurnitureTraitFinder = (
  furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>,
  trait: FurnitureTrait,
) => boolean;

export interface FoundFurniture extends FurnitureDescription, Pick<OwnedFurniture, 'kind' | 'typeId'> {
  readonly className: string;
}

export type FurnitureSearch = (words: string) => readonly FoundFurniture[];

export type FurnitureMenuName = 'friendLock' | 'garment' | 'mysteryBox' | 'randomTeleport' | 'seed';

export interface SelectedFurniture
  extends FurnitureReference,
    Pick<FloorFurniture, 'damage' | 'groupLook' | 'limitedEdition' | 'usableBy'> {
  readonly typeId: number;
  readonly rotation: number | undefined;
  readonly state: string;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly billboard: Billboard;
  readonly seedRarity: number | undefined;
  readonly rental: Rental | undefined;
  readonly menu: FurnitureMenuName | undefined;
  readonly chest: Pick<ChestSettings, 'amount' | 'isLocked' | 'isWired' | 'name'> | undefined;
}

export type FurnitureLook = Pick<OwnedFurniture, 'kind' | 'typeId' | 'state'> & {
  readonly groupLook?: GroupLook | undefined;
};

export interface Carrying {
  readonly kind: 'floor' | 'wall' | 'companion' | 'decoration';
  readonly isPlaced: boolean;
  readonly look?: FurnitureLook;
  readonly owned?: OwnedFurniture;
}

interface FurnitureTaker {
  readonly takenIds: Accessor<ReadonlySet<number>>;
  readonly take: (furniture: readonly OwnedFurniture[]) => void;
}

export interface BuildingControls {
  readonly inventory: Inventory;
  readonly isCarrying: Accessor<boolean>;
  readonly carrying: Accessor<Carrying | undefined>;
  readonly hasSpotForCarried: () => boolean;
  readonly placeCarried: () => void;
  readonly turnCarried: () => void;
  readonly pickUpCarried: () => void;
  readonly stopCarrying: () => void;
  readonly isRearranging: Accessor<boolean>;
  readonly rearrange: (isWanted: boolean) => void;
  readonly requestInventory: () => void;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadClassName: (furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>) => Promise<string>;
  readonly loadDescriptions: () => Promise<FurnitureDescriptionFinder>;
  readonly loadTraits: () => Promise<FurnitureTraitFinder>;
  readonly loadClassifier: () => Promise<FurnitureClassifier>;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadSearch: () => Promise<FurnitureSearch>;
  readonly canHangNotes: () => boolean;
  readonly carryFromInventory: (furniture: OwnedFurniture) => void;
  readonly furnitureTaker: Accessor<FurnitureTaker | undefined>;
  readonly giveFurnitureTo: (taker: FurnitureTaker) => () => void;
  readonly openPairing: (furniture: FurnitureReference) => void;
  readonly treatPet: (furniture: OwnedFurniture) => void;
  readonly carryFromRoom: (furniture: FurnitureReference) => void;
  readonly turn: (furniture: FurnitureReference) => void;
  readonly pickUp: (furniture: FurnitureReference) => void;
  readonly use: (furniture: FurnitureReference) => void;
  readonly hasPurposeForPlayer: (furniture: FurnitureReference) => boolean;
  readonly isMusicPlayer: (furniture: FurnitureReference) => boolean;
  readonly findDiscSongId: (furniture: FurnitureReference) => number | undefined;
  readonly isRecolorable: (furniture: FurnitureReference) => boolean;
  readonly isBillboard: (furniture: FurnitureReference) => boolean;
  readonly saveBillboard: (furnitureId: number, billboard: Billboard) => void;
  readonly loadShopOffer: (furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>) => Promise<number | undefined>;
  readonly loadRentOffer: (furniture: Pick<OwnedFurniture, 'kind' | 'typeId'>) => Promise<number | undefined>;
}

export const createFurnitureTaking = (): Pick<BuildingControls, 'furnitureTaker' | 'giveFurnitureTo'> => {
  const [furnitureTaker, setFurnitureTaker] = createSignal<FurnitureTaker>();
  return {
    furnitureTaker,
    giveFurnitureTo: (taker) => {
      setFurnitureTaker(taker);
      return () => {
        setFurnitureTaker((current) => (current === taker ? undefined : current));
      };
    },
  };
};
