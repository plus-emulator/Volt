export interface ModerationControls {
  readonly kick: (accountId: number) => void;
  readonly mute: (accountId: number, minutes: number) => void;
  readonly ban: (accountId: number, duration: 'hour' | 'day' | 'forever') => void;
  readonly giveRights: (accountId: number) => void;
  readonly removeRights: (accountId: number) => void;
  readonly ignore: (accountId: number) => void;
  readonly stopIgnoring: (accountId: number) => void;
  readonly answerDoorbell: (playerName: string, isWelcome: boolean) => void;
}
