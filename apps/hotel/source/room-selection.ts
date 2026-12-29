import type { RoomSelection as SelectionControls, SelectedFurniture } from '@volt/interface';
import type { SpriteOwner } from '@volt/scene';
import { type Avatar, findPlayerAvatar, type FurnitureReference, type Room } from '@volt/world';
import { type Accessor, createSignal, type Setter } from 'solid-js';

export class RoomSelection implements SelectionControls {
  readonly furniture: Accessor<SelectedFurniture | undefined>;
  readonly avatar: Accessor<Avatar | undefined>;
  readonly #setFurniture: Setter<SelectedFurniture | undefined>;
  readonly #setAvatar: Setter<Avatar | undefined>;
  readonly #room: Room;
  #owner: SpriteOwner | undefined;

  constructor(room: Room) {
    this.#room = room;
    [this.furniture, this.#setFurniture] = createSignal<SelectedFurniture>();
    [this.avatar, this.#setAvatar] = createSignal<Avatar>();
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

  readonly deselect = (): void => this.select(undefined);

  readonly selectPlayer = (playerId: number): void => {
    const avatar = findPlayerAvatar(this.#room.avatars, playerId);
    this.select(avatar && { kind: 'avatar', roomIndex: avatar.roomIndex });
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
