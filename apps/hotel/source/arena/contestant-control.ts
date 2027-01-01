import type { LobStyle } from '@volt/interface';
import { findTile, type Point } from '@volt/scene';
import type { HotelSession } from '@volt/session';
import { canMakeSnowball, type Contestant, UNITS_PER_TILE } from '@volt/snowstorm';
import type { Tile } from '@volt/world';
import type { ArenaStage } from './arena-stage.ts';
import { findContestant, isContestant } from './find-contestant.ts';
import type { MatchRunner } from './match-runner.ts';

const STYLE_NUMBERS = { quick: 0, shortLob: 1, longLob: 2, automatic: 3 };
const CHEST_HEIGHT = 40;

interface ControlOptions {
  readonly commands: HotelSession['panelCommands']['contestant'];
  readonly ownPlayerId: number;
  readonly runner: MatchRunner;
  readonly stage: ArenaStage;
}

export interface Aim {
  readonly point: Point;
  readonly reach: number;
}

export class ContestantControl {
  readonly #options: ControlOptions;
  #isHoldingSnowball = false;
  #requestedCount: number | undefined;

  constructor(options: ControlOptions) {
    this.#options = options;
  }

  #findTarget({ point, reach }: Aim): Contestant | undefined {
    const { runner, stage } = this.#options;
    const contestants = runner.match?.state.objects.filter(isContestant) ?? [];
    const owner = stage.roomCanvas.scene.findOwnerAt(point);
    if (owner?.kind === 'avatar') return contestants.find(({ id }) => id === owner.roomIndex);
    const distances = contestants.map((contestant) => {
      const feet = stage.roomCanvas.scene.avatars.findPoint(contestant.id);
      const distance = feet ? Math.hypot(feet.x - point.x, feet.y - CHEST_HEIGHT - point.y) : Number.POSITIVE_INFINITY;
      return { contestant, distance };
    });
    return distances
      .filter(({ distance }) => distance < reach)
      .toSorted((first, second) => first.distance - second.distance)[0]?.contestant;
  }

  findOpponent(aim: Aim): Contestant | undefined {
    const target = this.#findTarget(aim);
    return target && target.team !== this.#findOwn()?.team ? target : undefined;
  }

  click(aim: Aim, lob: LobStyle | undefined): void {
    const { commands, runner } = this.#options;
    const own = this.#findOwn();
    if (!own || !runner.match) return;
    const { turn } = runner.match.state;
    const target = this.#findTarget(aim);
    if (target?.id === own.id) commands.makeSnowball(turn);
    else if (target && target.team !== own.team) {
      commands.throwAtContestant(target.id, STYLE_NUMBERS[lob ?? 'automatic'], turn);
    } else this.#aimAtFloor(aim.point, lob, turn);
  }

  readonly holdSnowball = (isHeld: boolean): void => {
    this.#isHoldingSnowball = isHeld;
    this.#requestedCount = undefined;
    this.keepMaking();
  };

  keepMaking(): void {
    const own = this.#findOwn();
    const { commands, runner } = this.#options;
    if (own?.activity === 'making') this.#requestedCount = undefined;
    if (!own || !runner.match || !this.#shouldMake(own)) return;
    this.#requestedCount = own.snowballCount;
    commands.makeSnowball(runner.match.state.turn);
  }

  #shouldMake(own: Contestant): boolean {
    return this.#isHoldingSnowball && canMakeSnowball(own) && this.#requestedCount !== own.snowballCount;
  }

  #aimAtFloor(point: Point, lob: LobStyle | undefined, turn: number): void {
    const { commands } = this.#options;
    const tile = lob ? this.#findFloor(point) : (this.#findRayGunSpot(point) ?? this.#findFloor(point));
    if (!tile) return;
    const target = { x: tile.x * UNITS_PER_TILE, y: tile.y * UNITS_PER_TILE };
    if (lob) commands.throwAtTile(target, STYLE_NUMBERS[lob], turn);
    else commands.walkTo(target, turn);
  }

  #findFloor(point: Point): Tile | undefined {
    return findTile(point, this.#options.stage.arenaRoom.room.floorPlan);
  }

  #findRayGunSpot(point: Point): Tile | undefined {
    const { runner, stage } = this.#options;
    const owner = stage.roomCanvas.scene.findOwnerAt(point);
    if (owner?.kind !== 'floor') return undefined;
    return runner.match?.arena.rayGuns.find(({ furnitureId }) => furnitureId === owner.id)?.tileBehind;
  }

  #findOwn(): Contestant | undefined {
    const { ownPlayerId, runner } = this.#options;
    return runner.match && findContestant(runner.match.state, ownPlayerId);
  }
}
