export type SocketEnding = 'silent' | 'ended' | 'unreachable';

export type SessionStatus =
  | 'connecting'
  | 'signedIn'
  | 'signedOut'
  | 'refused'
  | SocketEnding
  | 'banned'
  | 'elsewhere'
  | 'idle'
  | 'closed'
  | 'maintenance';

export const LOGGED_OUT_REASON = 0;
export const BANNED_REASON = 1;

const STATUSES_BY_REASON: ReadonlyMap<number, SessionStatus> = new Map([
  [-2, 'maintenance'],
  [LOGGED_OUT_REASON, 'signedOut'],
  [BANNED_REASON, 'banned'],
  [10, 'banned'],
  [2, 'elsewhere'],
  [11, 'elsewhere'],
  [13, 'elsewhere'],
  [18, 'elsewhere'],
  [12, 'closed'],
  [19, 'closed'],
  [112, 'idle'],
]);

export class SessionEnding {
  readonly #onStatusChange: (status: SessionStatus) => void;
  #isClosingForMaintenance = false;
  #hasReason = false;

  constructor(onStatusChange: (status: SessionStatus) => void) {
    this.#onStatusChange = onStatusChange;
  }

  get isKnown(): boolean {
    return this.#hasReason || this.#isClosingForMaintenance;
  }

  announceMaintenance(isClosing: boolean): void {
    this.#isClosingForMaintenance = isClosing;
  }

  endWithReason(reason: number, isArriving: boolean): void {
    this.change(STATUSES_BY_REASON.get(reason) ?? (isArriving ? 'refused' : 'ended'));
    this.#hasReason = true;
  }

  endSocket(ending: SocketEnding, isArriving: boolean): void {
    if (ending !== 'silent' && this.#isClosingForMaintenance) this.change('maintenance');
    else this.change(ending === 'ended' && isArriving ? 'refused' : ending);
  }

  change(status: SessionStatus): void {
    if (!this.#hasReason) this.#onStatusChange(status);
  }
}
