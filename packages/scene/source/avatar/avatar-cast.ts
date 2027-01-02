import {
  type Avatar,
  BARE_BODY,
  type Expression,
  type Position,
  type Room,
  type RoomChange,
  type Speech,
} from '@volt/world';
import type { Sprite } from '../sprite.ts';
import { outline } from '../outline.ts';
import { type Point, projectPosition } from '../projection.ts';
import { AvatarActor } from './avatar-actor.ts';
import type { AvatarEffect } from './avatar-effect.ts';
import type { AvatarMarks } from './avatar-marks.ts';
import { concealAvatar } from './conceal-avatar.ts';
import type { Dance } from './dance.ts';
import { planEffect } from './effect-stages.ts';
import type { FigureArt } from './figure-art.ts';
import { FirstPoses } from './first-poses.ts';
import type { HabbiconArt } from './habbicon-art.ts';
import { PetActor } from './pet-actor.ts';
import type { PetArt } from './pet-art.ts';
import { readPetFigure } from './pet-figure.ts';
import { type AvatarTop, measureAvatarHeight } from './place-avatar.ts';
import type { EquippedFigure } from './wardrobe.ts';

export interface AvatarArtSource {
  readonly loadAvatarMarks: () => Promise<AvatarMarks>;
  readonly loadRareMarks: () => Promise<AvatarMarks>;
  readonly loadEffect: (effectNumber: number) => Promise<AvatarEffect | undefined>;
  readonly loadDance: (danceNumber: number) => Promise<Dance>;
  readonly loadHabbicon: (habbiconId: number) => Promise<HabbiconArt | undefined>;
  readonly loadPetArt: (typeId: number) => Promise<PetArt | undefined>;
  readonly loadFigureArt: (equippedFigure: EquippedFigure) => Promise<FigureArt | undefined>;
}

export interface CastMember {
  readonly roomIndex: number;
  readonly position: Position;
  readonly sprites: readonly Sprite[];
}

type Actor = AvatarActor | PetActor;

const FADED_OPACITY = 0.5;
const STAND_IN_FIGURE: EquippedFigure = { figure: BARE_BODY, carriedItemId: 0, signNumber: undefined };

const fade = ({ position, roomIndex, sprites }: CastMember): CastMember => ({
  position,
  roomIndex,
  sprites: sprites.map((sprite) => ({
    ...sprite,
    images: sprite.images.map((image) => ({ ...image, alpha: image.alpha * FADED_OPACITY })),
  })),
});

const isSameFigure = (first: EquippedFigure, second: EquippedFigure): boolean =>
  first.figure === second.figure &&
  first.carriedItemId === second.carriedItemId &&
  first.signNumber === second.signNumber;

export class AvatarCast {
  readonly #room: Room;
  readonly #artSource: AvatarArtSource;
  readonly #onChange: () => void;
  readonly #actors = new Map<number, Actor>();
  readonly #firstPoses: FirstPoses;
  #marks: AvatarMarks = new Map();
  #standIn: FigureArt | undefined;
  #preview: Avatar | undefined;
  #members: readonly CastMember[] | undefined;

  constructor(room: Room, artSource: AvatarArtSource, onChange: () => void) {
    this.#room = room;
    this.#artSource = artSource;
    this.#onChange = onChange;
    this.#firstPoses = new FirstPoses(room);
    void this.#loadMarks();
    void this.#loadStandIn();
  }

  get members(): readonly CastMember[] {
    this.#members ??= Array.from(this.#actors.values(), (actor) => (this.#isFaded(actor.avatar) ? fade(actor) : actor));
    return this.#members;
  }

  get nextChangeAt(): number {
    return this.#actors
      .values()
      .reduce((earliest, { nextChangeAt }) => Math.min(earliest, nextChangeAt), Number.POSITIVE_INFINITY);
  }

  findPoint(roomIndex: number): Point | undefined {
    const position = this.#actors.get(roomIndex)?.position;
    return position && projectPosition(position);
  }

  measureHeight(roomIndex: number, top: AvatarTop): number {
    const actor = this.#actors.get(roomIndex);
    if (!actor) return 0;
    const { avatar, position, sprites } = actor;
    return avatar.kind === 'pet' ? -outline(sprites, position, 0).top : measureAvatarHeight(avatar, top);
  }

  showPreview(preview: Avatar | undefined): void {
    const { roomIndex } = preview ?? this.#preview ?? {};
    this.#preview = preview;
    if (roomIndex !== undefined) this.#followAvatar(roomIndex);
  }

  follow(change: RoomChange): void {
    if (change.kind === 'cleared') {
      this.#actors.clear();
      this.#members = undefined;
    }
    if (change.kind === 'avatar') this.#followAvatar(change.roomIndex);
    if (change.kind === 'expression') this.#express(change.roomIndex, change.expression);
    if (change.kind === 'habbicon') void this.#showHabbicon(change.roomIndex, change.habbiconId);
    if (change.kind === 'gesture') this.#gesture(change.roomIndex, change.gesture);
    if (change.kind === 'speech') this.#speak(change.speech);
  }

  update(now: number, mostFirstPoses: number): boolean {
    this.#firstPoses.choose(this.#actors.values(), now, mostFirstPoses);
    let hasChanged = false;
    for (const actor of this.#actors.values()) {
      if (actor.nextChangeAt > now || (actor.hasUnshownArt && !this.#firstPoses.has(actor))) continue;
      actor.update(now, this.#marks, this.#standIn);
      hasChanged = true;
    }
    if (hasChanged) this.#members = undefined;
    return hasChanged;
  }

  #isFaded(avatar: Avatar): boolean {
    return avatar === this.#preview || avatar.arenaPose?.isShielded === true;
  }

  #followAvatar(roomIndex: number): void {
    this.#members = undefined;
    const avatar = this.#preview?.roomIndex === roomIndex ? this.#preview : this.#room.avatars.get(roomIndex);
    if (!avatar) {
      this.#actors.delete(roomIndex);
      return;
    }
    if (avatar.kind === 'pet') this.#followPet(avatar);
    else this.#followFigure(avatar.isBlocked ? concealAvatar(avatar) : avatar);
  }

  #followPet(pet: Avatar): void {
    const knownActor = this.#actors.get(pet.roomIndex);
    const actor = knownActor instanceof PetActor ? knownActor : new PetActor(pet);
    actor.follow(pet);
    this.#actors.set(pet.roomIndex, actor);
    if (actor !== knownActor) void this.#dressPet(actor);
  }

  #followFigure(avatar: Avatar): void {
    const knownActor = this.#actors.get(avatar.roomIndex);
    const actor = knownActor instanceof AvatarActor ? knownActor : new AvatarActor(avatar);
    const { danceNumber, effectNumber } = actor.avatar;
    const { equippedFigure } = actor;
    const isNew = actor !== knownActor;
    this.#actors.set(avatar.roomIndex, actor);
    actor.follow(avatar);
    if (isNew || !isSameFigure(actor.equippedFigure, equippedFigure)) void this.#dress(actor);
    if (isNew || avatar.danceNumber !== danceNumber) void this.#teachDance(actor);
    if (isNew || avatar.effectNumber !== effectNumber) void this.#applyEffect(actor);
  }

  #express(roomIndex: number, expression: Expression): void {
    const actor = this.#actors.get(roomIndex);
    if (!(actor instanceof AvatarActor)) return;
    actor.express(expression);
    if (expression.name === 'sign') void this.#dress(actor);
  }

  #gesture(roomIndex: number, gesture: string): void {
    this.#actors.get(roomIndex)?.gesture(gesture);
  }

  async #showHabbicon(roomIndex: number, habbiconId: number): Promise<void> {
    const actor = this.#actors.get(roomIndex);
    const art = await this.#artSource.loadHabbicon(habbiconId);
    if (!art || !(actor instanceof AvatarActor) || actor.avatar.isBlocked) return;
    actor.showHabbicon(art);
    this.#onChange();
  }

  #speak(speech: Speech): void {
    const actor = this.#actors.get(speech.speaker.roomIndex);
    if (actor instanceof AvatarActor) actor.speak(speech);
  }

  async #dressPet(actor: PetActor): Promise<void> {
    actor.dress(await this.#artSource.loadPetArt(readPetFigure(actor.avatar.figure).typeId));
    this.#onChange();
  }

  async #dress(actor: AvatarActor): Promise<void> {
    const { equippedFigure } = actor;
    const art = await this.#artSource.loadFigureArt(equippedFigure);
    if (!isSameFigure(actor.equippedFigure, equippedFigure)) return;
    actor.dress(art);
    this.#onChange();
  }

  async #teachDance(actor: AvatarActor): Promise<void> {
    const { danceNumber } = actor.avatar;
    const dance = danceNumber > 0 ? await this.#artSource.loadDance(danceNumber) : [];
    if (actor.avatar.danceNumber !== danceNumber) return;
    actor.dance(dance);
    this.#onChange();
  }

  async #applyEffect(actor: AvatarActor): Promise<void> {
    const { effectNumber } = actor.avatar;
    const stages = await Promise.all(
      planEffect(actor.playedEffectNumber, actor.avatar).map(async (stage) => ({
        ...stage,
        effect: stage.effectNumber > 0 ? await this.#artSource.loadEffect(stage.effectNumber) : undefined,
      })),
    );
    if (actor.avatar.effectNumber !== effectNumber) return;
    actor.playEffect(stages);
    this.#onChange();
  }

  async #loadMarks(): Promise<void> {
    this.#marks = await this.#artSource.loadAvatarMarks();
  }

  async #loadStandIn(): Promise<void> {
    this.#standIn = await this.#artSource.loadFigureArt(STAND_IN_FIGURE);
    for (const actor of this.#actors.values()) actor.follow(actor.avatar);
    this.#onChange();
  }
}
