import {
  encodeChangeBackdrop,
  encodeChangeGateFigure,
  encodeChangeHiddenArea,
  encodeChangeStackHeight,
  encodeChangeWalkHeight,
  encodeDressMannequin,
  encodeNameMannequin,
  encodeNudgeStackHeight,
  encodeRecolorFurniture,
} from '@volt/protocol';
import { type AreaHider, type BackdropTone, RECOLOR_SCOPES, type RecolorScope, splitColor } from '@volt/world';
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

export class FurnitureSettingsCommands {
  readonly #send: PacketSender;

  constructor(send: PacketSender) {
    this.#send = send;
  }

  readonly changeStackHeight = ({ furnitureId, height }: StackHeightChange): void => {
    this.#send(encodeChangeStackHeight({ furnitureId, height: measureHeight(height) }));
  };

  readonly changeWalkHeight = ({ furnitureId, height }: StackHeightChange, canWalkUnder: boolean): void => {
    this.#send(encodeChangeWalkHeight({ furnitureId, height: measureHeight(height), canWalkUnder }));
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

  readonly changeAreaHider = (furnitureId: number, { area, hasWallFurniture, isInvisible }: AreaHider): void => {
    this.#send(encodeChangeHiddenArea({ furnitureId, ...area, isInvisible, hasWallFurniture }));
  };

  readonly recolor = ({ color, furnitureId, scope }: Recoloring): void => {
    this.#send(encodeRecolorFurniture({ furnitureId, scope: RECOLOR_SCOPES.indexOf(scope), ...splitColor(color) }));
  };
}
