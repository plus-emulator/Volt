import type { RoomSelection as SelectionControls, SelectedFurniture } from '@volt/interface';
import type { SpriteOwner } from '@volt/scene';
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

const identifyHolder = (owner: SpriteOwner): HolderReference =>
  owner.kind === 'avatar' ? { kind: 'avatar', id: owner.roomIndex } : { kind: owner.kind, id: owner.id };

const isSameHolder = (first: HolderReference | undefined, second: HolderReference | undefined): boolean =>
  first?.kind === second?.kind && first?.id === second?.id;

const describeExtras = (
  furniture: FloorFurniture | WallFurniture,
): Pick<SelectedFurniture, 'billboard' | 'chest' | 'damage' | 'groupLook' | 'limitedEdition' | 'seedRarity'> => {
  const floorFurniture = 'damage' in furniture ? furniture : PLAIN_FURNITURE;
  const { damage, groupLook, limitedEdition, properties, seedRarity } = floorFurniture;
  return {
    billboard: readBillboard(floorFurniture),
    chest: properties.has('contents_count') ? readChestSettings(properties) : undefined,
    damage,
    limitedEdition,
    groupLook,
    seedRarity,
  };
};

export class RoomSelection implements SelectionControls {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly avatar: Accessor<Avatar | undefined>;
  readonly pressed: Accessor<HolderReference | undefined>;
  readonly pointed: Accessor<HolderReference | undefined>;
  readonly isMenuOpen: Accessor<boolean>;
  readonly #setMenuOpen: Setter<boolean>;
  readonly #setFurniture: Setter<SelectedFurniture | undefined>;
  readonly #setAvatar: Setter<Avatar | undefined>;
  readonly #setPressed: Setter<HolderReference | undefined>;
  readonly #setPointed: Setter<HolderReference | undefined>;
  readonly #room: Room;
  readonly #loadPanelCommands: () => void;
  #owner: SpriteOwner | undefined;
  #shownFurniture: FloorFurniture | WallFurniture | undefined;

  constructor(room: Room, loadPanelCommands: () => void) {
    this.#room = room;
    this.#loadPanelCommands = loadPanelCommands;
    [this.furniture, this.#setFurniture] = createSignal<SelectedFurniture>();
    [this.avatar, this.#setAvatar] = createSignal<Avatar>();
    [this.pressed, this.#setPressed] = createSignal<HolderReference>();
    [this.pointed, this.#setPointed] = createSignal<HolderReference | undefined>(undefined, { equals: isSameHolder });
    [this.isMenuOpen, this.#setMenuOpen] = createSignal(false);
    room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'furniture') this.#followFurniture();
      if (change.kind === 'cleared' || change.kind === 'avatar') this.#followAvatar();
    });
  }

  select(owner: SpriteOwner | undefined): void {
    this.#owner = owner;
    this.#setPressed(owner && identifyHolder(owner));
    this.#setFurniture(owner && owner.kind !== 'avatar' ? this.#describeFurniture(owner) : undefined);
    this.#setMenuOpen(owner?.kind === 'avatar');
    if (owner) this.#loadPanelCommands();
    this.#followAvatar();
  }

  pointAt(owner: SpriteOwner | undefined): void {
    this.#setPointed(owner && identifyHolder(owner));
  }

  readonly deselect = (): void => this.select(undefined);

  readonly closeMenu = (): void => {
    this.#setMenuOpen(false);
  };

  readonly selectHolder = ({ id, kind }: HolderReference): void =>
    this.select(kind === 'avatar' ? { kind, roomIndex: id } : { kind, id, layerTag: '' });

  readonly selectPlayer = (playerId: number): void => {
    const avatar = findPlayerAvatar(this.#room.avatars, playerId);
    if (avatar) this.selectHolder({ kind: 'avatar', id: avatar.roomIndex });
  };

  #describeFurniture({ id, kind }: FurnitureReference): SelectedFurniture | undefined {
    const furniture = this.#room.findFurniture({ id, kind });
    this.#shownFurniture = furniture;
    if (!furniture) return undefined;
    const { ownerId, state, typeId, usableBy } = furniture;
    const ownerName = this.#room.furnitureOwners.findName(ownerId);
    const rotation = 'rotation' in furniture ? furniture.rotation : undefined;
    return { id, kind, typeId, rotation, state, ownerId, ownerName, usableBy, ...describeExtras(furniture) };
  }

  #followFurniture(): void {
    if (!this.#owner || this.#owner.kind === 'avatar') return;
    const furniture = this.#room.findFurniture(this.#owner);
    if (!furniture) this.deselect();
    else if (furniture !== this.#shownFurniture) this.#setFurniture(this.#describeFurniture(this.#owner));
  }

  #followAvatar(): void {
    const avatar = this.#owner?.kind === 'avatar' ? this.#room.avatars.get(this.#owner.roomIndex) : undefined;
    this.#setAvatar(avatar);
    if (this.#owner?.kind === 'avatar' && !avatar) this.#owner = undefined;
  }
}
