import type { RoomSelection as SelectionControls, SelectedFurniture } from '@volt/interface';
import type { SpriteOwner } from '@volt/scene';
import { type Avatar, findPlayerAvatar, type FurnitureReference, type HolderReference, type Room } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';

const identifyHolder = (owner: SpriteOwner): HolderReference =>
  owner.kind === 'avatar' ? { kind: 'avatar', id: owner.roomIndex } : { kind: owner.kind, id: owner.id };

const isSameHolder = (first: HolderReference | undefined, second: HolderReference | undefined): boolean =>
  first?.kind === second?.kind && first?.id === second?.id;

export class RoomSelection implements SelectionControls {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly avatar: Accessor<Avatar | undefined>;
  readonly pointed: Accessor<HolderReference | undefined>;
  readonly #setFurniture: Setter<SelectedFurniture | undefined>;
  readonly #setAvatar: Setter<Avatar | undefined>;
  readonly #setPointed: Setter<HolderReference | undefined>;
  readonly #room: Room;
  #owner: SpriteOwner | undefined;

  constructor(room: Room) {
    this.#room = room;
    [this.furniture, this.#setFurniture] = createSignal<SelectedFurniture>();
    [this.avatar, this.#setAvatar] = createSignal<Avatar>();
    [this.pointed, this.#setPointed] = createSignal<HolderReference | undefined>(undefined, { equals: isSameHolder });
    room.subscribe((change) => {
      if (change.kind === 'cleared' || change.kind === 'furniture') this.#dropRemovedFurniture();
      if (change.kind === 'cleared' || change.kind === 'avatar') this.#followAvatar();
    });
  }

  select(owner: SpriteOwner | undefined): void {
    this.#owner = owner;
    this.#setFurniture(owner && owner.kind !== 'avatar' ? this.#describeFurniture(owner) : undefined);
    this.#followAvatar();
  }

  pointAt(owner: SpriteOwner | undefined): void {
    this.#setPointed(owner && identifyHolder(owner));
  }

  readonly deselect = (): void => this.select(undefined);

  readonly selectHolder = ({ id, kind }: HolderReference): void =>
    this.select(kind === 'avatar' ? { kind, roomIndex: id } : { kind, id, layerTag: '' });

  readonly selectPlayer = (playerId: number): void => {
    const avatar = findPlayerAvatar(this.#room.avatars, playerId);
    if (avatar) this.selectHolder({ kind: 'avatar', id: avatar.roomIndex });
  };

  #describeFurniture({ id, kind }: FurnitureReference): SelectedFurniture | undefined {
    const furniture = this.#room.findFurniture({ id, kind });
    if (!furniture) return undefined;
    const groupId = 'groupLook' in furniture ? furniture.groupLook?.id : undefined;
    const { ownerId, state, typeId } = furniture;
    return { id, kind, typeId, state, groupId, ownerId, ownerName: this.#room.furnitureOwners.findName(ownerId) };
  }

  #dropRemovedFurniture(): void {
    if (this.#owner && this.#owner.kind !== 'avatar' && !this.#room.findFurniture(this.#owner)) this.deselect();
  }

  #followAvatar(): void {
    const avatar = this.#owner?.kind === 'avatar' ? this.#room.avatars.get(this.#owner.roomIndex) : undefined;
    this.#setAvatar(avatar);
    if (this.#owner?.kind === 'avatar' && !avatar) this.#owner = undefined;
  }
}
