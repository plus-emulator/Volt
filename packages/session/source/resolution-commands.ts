import { encodeOpenResolution, encodeResetResolution } from '@volt/protocol/panel-packets.ts';
import type { Resolutions } from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const ONLY_LOOK = 0;

export class ResolutionCommands {
  static readonly follow = createApplier<ResolutionCommands>({
    achievementChanged: (commands, { achievement }) => commands.#refresh(achievement.id),
  });
  readonly #resolutions: Resolutions;
  readonly #send: PacketSender;

  constructor(resolutions: Resolutions, send: PacketSender) {
    this.#resolutions = resolutions;
    this.#send = send;
  }

  readonly open = (furnitureId: number): void =>
    this.#send(encodeOpenResolution({ furnitureId, achievementId: ONLY_LOOK }));

  readonly choose = (furnitureId: number, achievementId: number): void => {
    this.close();
    this.#send(encodeOpenResolution({ furnitureId, achievementId }));
  };

  readonly reset = (furnitureId: number): void => {
    this.close();
    this.#send(encodeResetResolution({ furnitureId }));
    this.open(furnitureId);
  };

  readonly close = (): void => this.#resolutions.open(undefined);

  readonly closeCompleted = (): void => this.#resolutions.complete(undefined);

  #refresh(achievementId: number): void {
    const { opened } = this.#resolutions;
    if (opened?.kind === 'progress' && opened.achievementId === achievementId) this.open(opened.furnitureId);
  }
}
