import { decodePacket, type IncomingPacket, isPanelPacket } from '@volt/protocol';
import type { RoomChange } from '@volt/world';
import { applyPacket } from './apply-packet.ts';
import type { RoomLoss } from './has-lost-subject.ts';
import type { HotelWorld } from './hotel-world.ts';
import type { CommandSources, PanelCommands } from './panel-commands.ts';
import { rationErrors } from './ration-errors.ts';

interface IntakeSources extends CommandSources {
  readonly handle: (packet: IncomingPacket) => void;
}

interface PanelPackets {
  readonly applyPanelPacket: (world: HotelWorld, packet: IncomingPacket) => void;
  readonly createPanelCommands: (sources: CommandSources) => PanelCommands;
  readonly decodePanelPacket: (frame: Uint8Array) => IncomingPacket | undefined;
  readonly followPanelPacket: (commands: PanelCommands, packet: IncomingPacket) => void;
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
  text: 'Part of the hotel could not be loaded. Open the room or window again.',
  imageUrl: undefined,
  onPress: undefined,
} as const;

const MOST_RETRIES = 2;
const RETRY_PAUSE_MILLISECONDS = 1500;

export class PacketIntake {
  readonly #sources: IntakeSources;
  readonly #reportUnreadablePacket = rationErrors();
  #panelPackets: PanelPackets | undefined;
  #panelCommands: PanelCommands | undefined;
  #loading: Promise<void> | undefined;
  #hasReportedFailure = false;
  #waitingSteps: (() => void)[] | undefined;
  #roomLosses: RoomLoss[] = [];

  constructor(sources: IntakeSources) {
    this.#sources = sources;
  }

  receive(frame: Uint8Array): void {
    this.#attempt(() => {
      if (!isPanelPacket(frame)) this.#receiveHotelPacket(frame);
      else if (this.#panelPackets) this.#receivePanelPacket(frame);
      else this.#hold(frame);
    });
  }

  apply(packet: IncomingPacket): void {
    const { world } = this.#sources;
    applyPacket(world, packet);
    if (!this.#panelPackets || !this.#panelCommands) return;
    this.#panelPackets.applyPanelPacket(world, packet);
    this.#panelPackets.followPanelPacket(this.#panelCommands, packet);
  }

  readonly loadPanelCommands = (): void => {
    this.#hasReportedFailure = false;
    void this.#loadPanelPackets();
  };

  readonly runCommand = (run: (commands: PanelCommands) => void): void => {
    if (this.#panelCommands) {
      run(this.#panelCommands);
      return;
    }
    this.#hasReportedFailure = false;
    this.#queue(() => {
      if (this.#panelCommands) run(this.#panelCommands);
    });
  };

  #receiveHotelPacket(frame: Uint8Array): void {
    const { handle } = this.#sources;
    const packet = decodePacket(frame);
    if (!packet) return;
    if (this.#waitingSteps && CHANGES_TO_PANELS.has(packet.kind)) this.#waitingSteps.push(() => handle(packet));
    else handle(packet);
  }

  #receivePanelPacket(frame: Uint8Array, laterLosses: readonly RoomLoss[] = []): void {
    const packet = this.#panelPackets?.decodePanelPacket(frame);
    if (packet && !this.#panelPackets?.hasLostSubject(packet, laterLosses)) this.#sources.handle(packet);
  }

  #hold(frame: Uint8Array): void {
    const lossCount = this.#roomLosses.length;
    this.#queue(() => this.#receivePanelPacket(frame, this.#roomLosses.slice(lossCount)));
  }

  #queue(step: () => void): void {
    if (this.#waitingSteps) this.#waitingSteps.push(step);
    else void this.#wait([step]);
  }

  async #wait(waitingSteps: (() => void)[]): Promise<void> {
    this.#waitingSteps = waitingSteps;
    const stopFollowing = this.#sources.world.room.subscribe((change) => this.#followRoom(change));
    await this.#loadPanelPackets();
    stopFollowing();
    this.#waitingSteps = undefined;
    if (!this.#panelPackets && !this.#hasReportedFailure) {
      this.#hasReportedFailure = true;
      this.#sources.world.announcements.add(LOADING_FAILURE);
    }
    for (const step of waitingSteps) this.#attempt(step);
    this.#roomLosses = [];
  }

  #followRoom(change: RoomChange): void {
    if (change.kind === 'cleared') this.#roomLosses.push({ kind: 'room' });
    if (change.kind !== 'furniture' || this.#sources.world.room.findFurniture(change.furniture)) return;
    this.#roomLosses.push({ kind: 'furniture', id: change.furniture.id });
  }

  #loadPanelPackets(): Promise<void> {
    this.#loading ??= this.#importPanelPackets();
    return this.#loading;
  }

  async #importPanelPackets(retriesLeft = MOST_RETRIES): Promise<void> {
    try {
      this.#panelPackets = await import('./panel-packets.ts');
      this.#panelCommands = this.#panelPackets.createPanelCommands(this.#sources);
    } catch (error) {
      if (retriesLeft > 0) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_PAUSE_MILLISECONDS));
        await this.#importPanelPackets(retriesLeft - 1);
      } else {
        this.#loading = undefined;
        reportError(error);
      }
    }
  }

  #attempt(step: () => void): void {
    try {
      step();
    } catch (error) {
      this.#reportUnreadablePacket(error);
      this.#panelCommands?.inventory.stopAwaiting();
    }
  }
}
