import { Subscribable } from './subscribable.ts';

export type RaidSensitivity = 'low' | 'medium' | 'high';

export type RaidAction = 'kick' | 'ban';

export interface RaidSettings {
  readonly isEnabled: boolean;
  readonly sensitivity: RaidSensitivity;
  readonly action: RaidAction;
  readonly banSeconds: number;
  readonly isGuardEnabled: boolean;
  readonly guardSeconds: number;
  readonly guardSensitivity: RaidSensitivity;
}

export interface RaidReport {
  readonly roomId: number;
  readonly settings: RaidSettings;
  readonly isRaidActive: boolean;
  readonly lastRaidAt: number | undefined;
}

export type RaidSaveAnswer = 'saved' | 'disabled' | 'roomGone' | 'forbidden' | 'invalid' | 'unconfirmed' | 'failed';

export type RaidProtectionChange =
  | { readonly kind: 'described' }
  | { readonly kind: 'answered'; readonly roomId: number; readonly answer: RaidSaveAnswer };

export class RaidProtection extends Subscribable<[RaidProtectionChange]> {
  #report: RaidReport | undefined;

  get report(): RaidReport | undefined {
    return this.#report;
  }

  describe(report: RaidReport | undefined): void {
    this.#report = report;
    this.announce({ kind: 'described' });
  }

  answer(report: RaidReport, answer: RaidSaveAnswer): void {
    this.describe(report);
    this.announce({ kind: 'answered', roomId: report.roomId, answer });
  }
}
