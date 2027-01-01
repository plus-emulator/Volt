import {
  encodeChangeBackdrop,
  encodeChangeBillboard,
  encodeChangeGateFigure,
  encodeChangeHiddenArea,
  encodeChangeStackHeight,
  encodeChangeWalkHeight,
  encodeDressMannequin,
  encodeNameMannequin,
  encodeNudgeStackHeight,
  encodePairTeleporters,
  encodeRecolorFurniture,
} from '@volt/protocol/panel-packets.ts';
import {
  type AreaHider,
  type BackdropTone,
  type Billboard,
  RECOLOR_SCOPES,
  type RecolorScope,
  splitColor,
} from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const HEIGHT_STEPS_PER_TILE = 100;
const ABOVE_STACK = -100;

interface StackHeightChange {
  readonly furnitureId: number;
  readonly height: number;
}

interface GateFigure {
  readonly gender: string;
  readonly figure: string;
}

interface Recoloring {
  readonly furnitureId: number;
  readonly scope: RecolorScope;
  readonly color: number;
}

const measureHeight = (height: number): number => Math.round(height * HEIGHT_STEPS_PER_TILE);

const PERCENT = 100;

const writeBillboard = (billboard: Billboard): readonly string[] =>
  Object.entries({
    imageUrl: billboard.imageUrl,
    clickUrl: billboard.linkUrl,
    offsetX: billboard.offsetX,
    offsetY: billboard.offsetY,
    offsetZ: billboard.offsetZ,
    scale: Math.round(billboard.scale * PERCENT),
    alpha: Math.round(billboard.opacity * PERCENT),
  }).flatMap(([name, value]) => [name, String(value)]);

export class FurnitureSettingsCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly changeStackHeight = ({ furnitureId, height }: StackHeightChange): void => {
    this.#send(encodeChangeStackHeight({ furnitureId, height: measureHeight(height) }));
  };

  readonly changeWalkHeight = ({ furnitureId, height }: StackHeightChange, canShareTile: boolean): void => {
    this.#send(encodeChangeWalkHeight({ furnitureId, height: measureHeight(height), canShareTile }));
  };

  readonly liftAboveStack = (furnitureId: number): void => {
    this.#send(encodeChangeStackHeight({ furnitureId, height: ABOVE_STACK }));
  };

  readonly nudgeStackHeight = (furnitureId: number, isDown: boolean): void => {
    this.#send(encodeNudgeStackHeight({ furnitureId, isDown }));
  };

  readonly dressMannequin = (furnitureId: number): void => {
    this.#send(encodeDressMannequin({ furnitureId }));
  };

  readonly nameMannequin = (furnitureId: number, name: string): void => {
    this.#send(encodeNameMannequin({ furnitureId, name }));
  };

  readonly changeGateFigure = (furnitureId: number, { figure, gender }: GateFigure): void => {
    this.#send(encodeChangeGateFigure({ furnitureId, gender, figure }));
  };

  readonly changeBackdrop = (furnitureId: number, tone: BackdropTone): void => {
    this.#send(encodeChangeBackdrop({ furnitureId, ...tone }));
  };

  readonly changeBillboard = (furnitureId: number, billboard: Billboard): void => {
    this.#send(encodeChangeBillboard({ furnitureId, properties: writeBillboard(billboard) }));
  };

  readonly changeAreaHider = (furnitureId: number, { area, hasWallFurniture, isInvisible }: AreaHider): void => {
    this.#send(encodeChangeHiddenArea({ furnitureId, ...area, isInvisible, hasWallFurniture }));
  };

  readonly pairTeleporters = (furnitureId: number, partnerId: number): void => {
    this.#send(encodePairTeleporters({ furnitureId, partnerId }));
  };

  readonly recolor = ({ color, furnitureId, scope }: Recoloring): void => {
    this.#send(encodeRecolorFurniture({ furnitureId, scope: RECOLOR_SCOPES.indexOf(scope), ...splitColor(color) }));
  };
}
