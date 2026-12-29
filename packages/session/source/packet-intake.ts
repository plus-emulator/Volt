import { decodePacket, type IncomingPacket, isPanelPacket } from '@volt/protocol';
import type { RoomChange } from '@volt/world';
import { applyPacket } from './apply-packet.ts';
import type { RoomLoss } from './has-lost-subject.ts';
import type { HotelWorld } from './hotel-world.ts';
import { rationErrors } from './ration-errors.ts';

interface PanelPackets {
  readonly applyPanelPacket: (world: HotelWorld, packet: IncomingPacket) => void;
  readonly decodePanelPacket: (frame: Uint8Array) => IncomingPacket | undefined;
  readonly hasLostSubject: (packet: IncomingPacket, losses: readonly RoomLoss[]) => boolean;
}

const CHANGES_TO_PANELS: ReadonlySet<IncomingPacket['kind']> = new Set([
  'achievementChanged',
  'catalogueChanged',
  'favouriteGroupChanged',
  'groupBadgesListed',
  'groupInvitationsCounted',
  'inventoryOutdated',
  'newThingsArrived',
  'questCancelled',
  'questCompleted',
  'questStarted',
  'rewardTracksListed',
  'trackTaskAdvanced',
]);

const LOADING_FAILURE = {
  kind: 'notice',
  text: 'Part of the hotel could not be loaded. Close this window and open it again.',
  imageUrl: undefined,
  onPress: undefined,
} as const;

export class PacketIntake {
  readonly #world: HotelWorld;
  readonly #handle: (packet: IncomingPacket) => void;
  readonly #onUnreadablePacket: () => void;
  readonly #reportUnreadablePacket = rationErrors();
  #panelPackets: PanelPackets | undefined;
  #loading: Promise<void> | undefined;
  #loadingError: unknown;
  #hasReportedFailure = false;
  #waitingSteps: (() => void)[] | undefined;
  #roomLosses: RoomLoss[] = [];

  constructor(world: HotelWorld, handle: (packet: IncomingPacket) => void, onUnreadablePacket: () => void) {
    this.#world = world;
    this.#handle = handle;
    this.#onUnreadablePacket = onUnreadablePacket;
  }

  receive(frame: Uint8Array): void {
    this.#attempt(() => {
      if (!isPanelPacket(frame)) this.#receiveHotelPacket(frame);
      else if (this.#panelPackets) this.#receivePanelPacket(frame);
      else this.#hold(frame);
    });
  }

  apply(packet: IncomingPacket): void {
    applyPacket(this.#world, packet);
    this.#panelPackets?.applyPanelPacket(this.#world, packet);
  }

  expectPanelPackets(): void {
    this.#hasReportedFailure = false;
    void this.#loadPanelPackets();
  }

  #receiveHotelPacket(frame: Uint8Array): void {
    const packet = decodePacket(frame);
    if (!packet) return;
    if (this.#waitingSteps && CHANGES_TO_PANELS.has(packet.kind)) this.#waitingSteps.push(() => this.#handle(packet));
    else this.#handle(packet);
  }

  #receivePanelPacket(frame: Uint8Array): void {
    const packet = this.#panelPackets?.decodePanelPacket(frame);
    if (packet) this.#handle(packet);
  }

  #receiveHeldPacket(frame: Uint8Array, laterLosses: readonly RoomLoss[]): void {
    const packet = this.#panelPackets?.decodePanelPacket(frame);
    if (packet && !this.#panelPackets?.hasLostSubject(packet, laterLosses)) this.#handle(packet);
  }

  #hold(frame: Uint8Array): void {
    const lossCount = this.#roomLosses.length;
    const step = (): void => this.#receiveHeldPacket(frame, this.#roomLosses.slice(lossCount));
    if (this.#waitingSteps) this.#waitingSteps.push(step);
    else void this.#wait([step]);
  }

  async #wait(waitingSteps: (() => void)[]): Promise<void> {
    this.#waitingSteps = waitingSteps;
    const stopFollowing = this.#world.room.subscribe((change) => this.#followRoom(change));
    await this.#loadPanelPackets();
    stopFollowing();
    this.#waitingSteps = undefined;
    if (!this.#panelPackets) this.#reportFailure();
    for (const step of waitingSteps) this.#attempt(step);
    this.#roomLosses = [];
  }

  #followRoom(change: RoomChange): void {
    if (change.kind === 'cleared') this.#roomLosses.push({ kind: 'room' });
    if (change.kind !== 'furniture' || this.#world.room.findFurniture(change.furniture)) return;
    this.#roomLosses.push({ kind: 'furniture', id: change.furniture.id });
  }

  #loadPanelPackets(): Promise<void> {
    this.#loading ??= this.#importPanelPackets();
    return this.#loading;
  }

  async #importPanelPackets(): Promise<void> {
    try {
      this.#panelPackets = await import('./panel-packets.ts');
    } catch (error) {
      this.#loading = undefined;
      this.#loadingError = error;
    }
  }

  #reportFailure(): void {
    if (this.#hasReportedFailure) return;
    this.#hasReportedFailure = true;
    reportError(this.#loadingError);
    this.#world.announcements.add(LOADING_FAILURE);
  }

  #attempt(step: () => void): void {
    try {
      step();
    } catch (error) {
      this.#reportUnreadablePacket(error);
      this.#onUnreadablePacket();
    }
  }
}
