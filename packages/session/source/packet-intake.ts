import { decodePacket, type IncomingPacket, isPanelPacket } from '@volt/protocol';
import { applyPacket } from './apply-packet.ts';
import type { HotelWorld } from './hotel-world.ts';
import { rationErrors } from './ration-errors.ts';

interface PanelPackets {
  readonly applyPanelPacket: (world: HotelWorld, packet: IncomingPacket) => void;
  readonly decodePanelPacket: (frame: Uint8Array) => IncomingPacket | undefined;
}

const LOADING_FAILURE = {
  kind: 'notice',
  text: 'Part of the hotel could not be loaded. Close this window and open it again.',
  imageUrl: undefined,
  onPress: undefined,
} as const;

export class PacketIntake {
  readonly #world: HotelWorld;
  readonly #handle: (packet: IncomingPacket) => void;
  readonly #reportUnreadablePacket = rationErrors();
  #panelPackets: PanelPackets | undefined;
  #loading: Promise<void> | undefined;
  #waitingFrames: Uint8Array[] | undefined;

  constructor(world: HotelWorld, handle: (packet: IncomingPacket) => void) {
    this.#world = world;
    this.#handle = handle;
  }

  receive(frame: Uint8Array): void {
    if (this.#waitingFrames) this.#waitingFrames.push(frame);
    else if (this.#panelPackets || !isPanelPacket(frame)) this.#decode(frame);
    else void this.#wait([frame]);
  }

  apply(packet: IncomingPacket): void {
    applyPacket(this.#world, packet);
    this.#panelPackets?.applyPanelPacket(this.#world, packet);
  }

  loadPanelPackets(): Promise<void> {
    this.#loading ??= this.#importPanelPackets();
    return this.#loading;
  }

  async #importPanelPackets(): Promise<void> {
    try {
      this.#panelPackets = await import('./panel-packets.ts');
    } catch (error) {
      this.#loading = undefined;
      reportError(error);
    }
  }

  async #wait(waitingFrames: Uint8Array[]): Promise<void> {
    this.#waitingFrames = waitingFrames;
    await this.loadPanelPackets();
    if (!this.#panelPackets) this.#world.announcements.add(LOADING_FAILURE);
    this.#waitingFrames = undefined;
    for (const frame of waitingFrames) this.#decode(frame);
  }

  #decode(frame: Uint8Array): void {
    try {
      const packet = decodePacket(frame) ?? this.#panelPackets?.decodePanelPacket(frame);
      if (packet) this.#handle(packet);
    } catch (error) {
      this.#reportUnreadablePacket(error);
    }
  }
}
