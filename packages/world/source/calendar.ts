export interface Calendar {
  readonly name: string;
  readonly today: number;
  readonly dayCount: number;
  readonly openedDays: ReadonlySet<number>;
  readonly missedDays: ReadonlySet<number>;
}

export interface DoorReward {
  readonly day: number;
  readonly className: string;
  readonly imagePath: string;
}

export type DoorStatus = 'ahead' | 'ready' | 'opened' | 'missed';

export const listDoors = ({ dayCount, missedDays, openedDays, today }: Calendar): readonly DoorStatus[] =>
  Array.from({ length: dayCount }, (_unused, day) => {
    if (openedDays.has(day)) return 'opened';
    if (missedDays.has(day)) return 'missed';
    return day <= today ? 'ready' : 'ahead';
  });
