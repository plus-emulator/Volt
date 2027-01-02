import type { ConversationLine } from './conversations.ts';
import { Subscribable } from './subscribable.ts';

export type HelpRequestKind = 'newcomerTour' | 'question' | 'tour';

export interface HelpRequest {
  readonly kind: HelpRequestKind;
  readonly text: string;
}

export interface HelpPartner {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
}

export interface Duty {
  readonly isOnDuty: boolean;
  readonly tourGuideCount: number;
  readonly questionGuideCount: number;
  readonly guardianCount: number;
}

type GuideNews = 'askerOutside' | 'invitationFailed' | 'invitationSent';

export type HelpLine =
  | { readonly kind: GuideNews | 'speech'; readonly line: ConversationLine }
  | {
      readonly kind: 'invitation';
      readonly line: ConversationLine;
      readonly roomId: number;
      readonly roomName: string;
    };

export interface HelpSession {
  readonly isGuide: boolean;
  readonly request: HelpRequest;
  readonly partner: HelpPartner;
  readonly lines: readonly HelpLine[];
  readonly isPartnerTyping: boolean;
}

export type HelpEnd = 'interrupted' | 'byAsker' | 'byGuide';

export type ChatVote = 'acceptable' | 'bad' | 'veryBad';

export type GuardianVote = ChatVote | 'waiting' | 'refused' | 'searching';

export interface ReviewedChat {
  readonly happenedAt: number;
  readonly speeches: readonly { readonly speakerNumber: number; readonly text: string }[];
}

interface VoteCount {
  readonly ownVote: ChatVote | undefined;
  readonly votes: readonly GuardianVote[];
}

export type HelpStage =
  | { readonly kind: 'waiting'; readonly request: HelpRequest; readonly waitSeconds: number }
  | { readonly kind: 'offered'; readonly request: HelpRequest; readonly answerBy: number }
  | { readonly kind: 'running'; readonly session: HelpSession }
  | { readonly kind: 'ended'; readonly session: HelpSession; readonly end: HelpEnd }
  | { readonly kind: 'thanked' }
  | { readonly kind: 'refused'; readonly isTour: boolean }
  | { readonly kind: 'failed' }
  | ReviewStage;

export type ReviewStage =
  | { readonly kind: 'reviewOffered'; readonly answerBy: number }
  | { readonly kind: 'gathering' }
  | { readonly kind: 'voting'; readonly voteBy: number; readonly chat: ReviewedChat }
  | ({ readonly kind: 'counting' } & VoteCount)
  | ({ readonly kind: 'decided'; readonly verdict: ChatVote | undefined } & VoteCount);

export type PendingCase =
  | { readonly kind: 'ownCase' | 'tour' }
  | { readonly kind: 'question'; readonly askedAt: number; readonly text: string }
  | {
      readonly kind: 'bullyReport';
      readonly askedAt: number;
      readonly name: string;
      readonly figure: string;
      readonly roomName: string;
    };

export class HelpDesk extends Subscribable {
  #duty: Duty | undefined;
  #stage: HelpStage | undefined;
  #pendingCase: PendingCase | undefined;

  get duty(): Duty | undefined {
    return this.#duty;
  }

  get stage(): HelpStage | undefined {
    return this.#stage;
  }

  get pendingCase(): PendingCase | undefined {
    return this.#pendingCase;
  }

  changeDuty(duty: Duty): void {
    this.#duty = duty;
    this.announce();
  }

  showPendingCase(pendingCase: PendingCase | undefined): void {
    this.#pendingCase = pendingCase;
    this.announce();
  }

  enter(stage: HelpStage): void {
    this.#stage = stage;
    this.announce();
  }

  leave(): void {
    this.#stage = undefined;
    this.announce();
  }

  change(step: (stage: HelpStage | undefined) => HelpStage | undefined): void {
    this.#stage = step(this.#stage);
    this.announce();
  }
}
