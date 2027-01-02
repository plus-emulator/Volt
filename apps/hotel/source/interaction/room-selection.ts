import type { Overlap, RoomPicking, RoomSelection as SelectionControls, SelectedFurniture } from '@volt/interface';
import type { SpriteOwner } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import {
  type Avatar,
  findPlayerAvatar,
  type FloorFurniture,
  type FurnitureReference,
  type HolderReference,
  PLAIN_FURNITURE,
  readBillboard,
  readChestSettings,
  type Room,
  type WallFurniture,
} from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';
import type { FurnitureUser } from './furniture-user.ts';

export const identifyHolder = (owner: SpriteOwner): HolderReference =>
  owner.kind === 'avatar' ? { kind: 'avatar', id: owner.roomIndex } : { kind: owner.kind, id: owner.id };

const isSameHolder = (first: HolderReference | undefined, second: HolderReference | undefined): boolean =>
  first?.kind === second?.kind && first?.id === second?.id;

const describeExtras = (
  furniture: FloorFurniture | WallFurniture,
): Pick<
  SelectedFurniture,
  'billboard' | 'chest' | 'damage' | 'groupLook' | 'limitedEdition' | 'rental' | 'seedRarity'
> => {
  const floorFurniture = 'damage' in furniture ? furniture : PLAIN_FURNITURE;
  const { damage, groupLook, limitedEdition, properties, seedRarity } = floorFurniture;
  return {
    rental: furniture.rental,
    billboard: readBillboard(floorFurniture),
    chest: properties.has('contents_count') ? readChestSettings(properties) : undefined,
    damage,
    limitedEdition,
    groupLook,
    seedRarity,
  };
};

interface SelectionSources extends Pick<RoomPicking, 'highlight'> {
  readonly room: Room;
  readonly session: Pick<HotelSession, 'loadPanelCommands'>;
  readonly user: Pick<FurnitureUser, 'findMenu'>;
}

export class RoomSelection implements SelectionControls {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly avatar: Accessor<Avatar | undefined>;
  readonly pressed: Accessor<HolderReference | undefined>;
  readonly pointed: Accessor<HolderReference | undefined>;
  readonly overlap: Accessor<Overlap | undefined>;
  readonly isMenuOpen: Accessor<boolean>;
  readonly #setMenuOpen: Setter<boolean>;
  readonly #setFurniture: Setter<SelectedFurniture | undefined>;
  readonly #setAvatar: Setter<Avatar | undefined>;
  readonly #setPressed: Setter<HolderReference | undefined>;
  readonly #setOverlap: Setter<Overlap | undefined>;
  readonly #setPointed: Setter<HolderReference | undefined>;
  readonly #sources: SelectionSources;
  #stopHighlight: (() => void) | undefined;
  #owner: SpriteOwner | undefined;
  #loadingOverlap: Promise<Overlap | undefined> | undefined;
  #shownFurniture: FloorFurniture | WallFurniture | undefined;

  constructor(sources: SelectionSources) {
    this.#sources = sources;
    [this.overlap, this.#setOverlap] = createSignal<Overlap>();
    [this.furniture, this.#setFurniture] = createSignal<SelectedFurniture>();
    [this.avatar, this.#setAvatar] = createSignal<Avatar>();
    [this.pressed, this.#setPressed] = createSignal<HolderReference>();
    [this.pointed, this.#setPointed] = createSignal<HolderReference | undefined>(undefined, { equals: isSameHolder });
    [this.isMenuOpen, this.#setMenuOpen] = createSignal(false);
    sources.room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'furniture') this.#followFurniture();
      if (change.kind === 'cleared' || change.kind === 'avatar') this.#followAvatar();
      if (change.kind === 'cleared') this.closeOverlap();
    });
  }

  select(owner: SpriteOwner | undefined): void {
    this.#stopHighlight?.();
    this.#stopHighlight = undefined;
    this.#owner = owner;
    this.#setPressed(owner && identifyHolder(owner));
    const furniture = this.#showFurniture(owner);
    this.#setMenuOpen(owner?.kind === 'avatar' || furniture?.menu !== undefined);
    if (owner) this.#sources.session.loadPanelCommands();
    this.#followAvatar();
  }

  pointAt(owner: SpriteOwner | undefined): void {
    this.#setPointed(owner && identifyHolder(owner));
  }

  async openOverlap(loadingOverlap: Promise<Overlap | undefined>): Promise<void> {
    this.#loadingOverlap = loadingOverlap;
    const overlap = await loadingOverlap;
    if (this.#loadingOverlap === loadingOverlap) this.#setOverlap(overlap);
  }

  readonly closeOverlap = (): void => {
    this.#loadingOverlap = undefined;
    this.#setOverlap(undefined);
  };

  readonly deselect = (): void => this.select(undefined);

  readonly closeMenu = (): void => {
    this.#setMenuOpen(false);
  };

  readonly selectHolder = ({ id, kind }: HolderReference): void =>
    this.select(kind === 'avatar' ? { kind, roomIndex: id } : { kind, id, layerTag: '' });

  readonly chooseHolder = (holder: HolderReference): void => {
    this.selectHolder(holder);
    if (holder.kind !== 'avatar') this.#stopHighlight = this.#sources.highlight([holder], 'chosen');
  };

  readonly selectPlayer = (playerId: number): void => {
    const avatar = findPlayerAvatar(this.#sources.room.avatars, playerId);
    if (avatar) this.selectHolder({ kind: 'avatar', id: avatar.roomIndex });
  };

  #showFurniture(owner: SpriteOwner | undefined): SelectedFurniture | undefined {
    const furniture = owner && owner.kind !== 'avatar' ? this.#describeFurniture(owner) : undefined;
    this.#setFurniture(furniture);
    return furniture;
  }

  #describeFurniture({ id, kind }: FurnitureReference): SelectedFurniture | undefined {
    const { room, user } = this.#sources;
    const furniture = room.findFurniture({ id, kind });
    this.#shownFurniture = furniture;
    if (!furniture) return undefined;
    const { ownerId, state, typeId, usableBy } = furniture;
    const ownerName = room.furnitureOwners.findName(ownerId);
    const rotation = 'rotation' in furniture ? furniture.rotation : undefined;
    const menu = user.findMenu({ id, kind });
    return { id, kind, typeId, rotation, state, ownerId, ownerName, usableBy, menu, ...describeExtras(furniture) };
  }

  #followFurniture(): void {
    if (!this.#owner || this.#owner.kind === 'avatar') return;
    const furniture = this.#sources.room.findFurniture(this.#owner);
    if (!furniture) this.deselect();
    else if (furniture !== this.#shownFurniture) this.#setFurniture(this.#describeFurniture(this.#owner));
  }

  #followAvatar(): void {
    const avatar = this.#owner?.kind === 'avatar' ? this.#sources.room.avatars.get(this.#owner.roomIndex) : undefined;
    this.#setAvatar(avatar);
    if (this.#owner?.kind === 'avatar' && !avatar) this.#owner = undefined;
  }
}
