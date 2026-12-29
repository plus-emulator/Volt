import {
  type ServerMessage,
  type ServerQuestion,
  isListOf,
  isMissingOr,
  isNumber,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface BuildResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly done?: number;
  readonly failed?: number;
}

export interface CopyRequest {
  readonly direction: Direction;
}

export type Direction = 'North' | 'East' | 'South' | 'West';

export type Grow = 'Area' | 'SameKind';

export interface GrowRequest {
  readonly how: Grow;
}

export interface HeightRequest {
  readonly height: number;
}

export interface MoveRequest {
  readonly direction: Direction;
}

export interface RaiseRequest {
  readonly by: number;
}

export interface RotateRequest {
  readonly rotation: number;
}

export interface SelectAreaRequest {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
}

export interface SelectRequest {
  readonly furni: number;
}

export interface SelectionMessage {
  readonly count: number;
  readonly limit: number;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly furni: readonly number[];
}

export interface StateRequest {
  readonly state: number;
}

const isSelectionMessage = isRecordOf<SelectionMessage>({
  count: isNumber,
  limit: isNumber,
  canUndo: isTrueOrFalse,
  canRedo: isTrueOrFalse,
  furni: isListOf(isNumber),
});

const isBuildResult = isRecordOf<BuildResult>({
  ok: isTrueOrFalse,
  error: isMissingOr(isText),
  done: isMissingOr(isNumber),
  failed: isMissingOr(isNumber),
});

export const selectionMessage: ServerMessage<SelectionMessage> = {
  name: 'buildtool.selection',
  isContent: isSelectionMessage,
};

export const askClear = (): ServerQuestion<BuildResult> => ({
  name: 'buildtool.clear',
  content: {},
  isAnswer: isBuildResult,
});

export const askCopy = (content: CopyRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.copy',
  content,
  isAnswer: isBuildResult,
});

export const askGrow = (content: GrowRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.grow',
  content,
  isAnswer: isBuildResult,
});

export const askHeight = (content: HeightRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.height',
  content,
  isAnswer: isBuildResult,
});

export const askMove = (content: MoveRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.move',
  content,
  isAnswer: isBuildResult,
});

export const askPickUp = (): ServerQuestion<BuildResult> => ({
  name: 'buildtool.pick_up',
  content: {},
  isAnswer: isBuildResult,
});

export const askRaise = (content: RaiseRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.raise',
  content,
  isAnswer: isBuildResult,
});

export const askRedo = (): ServerQuestion<BuildResult> => ({
  name: 'buildtool.redo',
  content: {},
  isAnswer: isBuildResult,
});

export const askRotate = (content: RotateRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.rotate',
  content,
  isAnswer: isBuildResult,
});

export const askSelect = (content: SelectRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.select',
  content,
  isAnswer: isBuildResult,
});

export const askSelectArea = (content: SelectAreaRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.select_area',
  content,
  isAnswer: isBuildResult,
});

export const askState = (content: StateRequest): ServerQuestion<BuildResult> => ({
  name: 'buildtool.state',
  content,
  isAnswer: isBuildResult,
});

export const askUndo = (): ServerQuestion<BuildResult> => ({
  name: 'buildtool.undo',
  content: {},
  isAnswer: isBuildResult,
});
