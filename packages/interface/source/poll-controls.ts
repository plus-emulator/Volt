import type { RoomPolls } from '@volt/world';

export interface PollControls {
  readonly roomPolls: RoomPolls;
  readonly commands: {
    readonly start: (pollId: number) => void;
    readonly decline: (pollId: number) => void;
    readonly answer: (pollId: number, questionId: number, answers: readonly string[]) => void;
    readonly vote: (questionId: number, isYes: boolean) => void;
  };
}
