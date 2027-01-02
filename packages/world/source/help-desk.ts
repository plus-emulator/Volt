import { type ConversationLine, createEventLine } from './conversations.ts';
import { Subscribable } from './subscribable.ts';

const MOST_HELP_LINES = 200;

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

type ReviewStage =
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

const REVIEW_KINDS: ReadonlySet<HelpStage['kind']> = new Set<ReviewStage['kind']>([
  'reviewOffered',
  'gathering',
  'voting',
  'counting',
  'decided',
]);

const LASTING_KINDS: ReadonlySet<HelpStage['kind']> = new Set<HelpStage['kind']>(['thanked', 'refused', 'failed']);

const createLine = (isOwn: boolean, text = ''): ConversationLine => ({ ...createEventLine('message', text), isOwn });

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

  start(asker: HelpPartner, guide: HelpPartner): void {
    const stage = this.#stage;
    if (stage?.kind !== 'waiting' && stage?.kind !== 'offered') return;
    const isGuide = stage.kind === 'offered';
    const { request } = stage;
    this.enter({
      kind: 'running',
      session: {
        isGuide,
        request,
        partner: isGuide ? asker : guide,
        lines:
          isGuide || request.kind === 'question' ? [{ kind: 'speech', line: createLine(!isGuide, request.text) }] : [],
        isPartnerTyping: false,
      },
    });
  }

  missAsker(): void {
    this.#addLine({ kind: 'askerOutside', line: createLine(true) });
  }

  hear(text: string, senderId: number): void {
    const stage = this.#stage;
    if (stage?.kind !== 'running') return;
    this.#addLine({ kind: 'speech', line: createLine(senderId !== stage.session.partner.accountId, text) });
  }

  receiveInvitation(roomId: number, roomName: string): void {
    const stage = this.#stage;
    if (stage?.kind !== 'running') return;
    if (!stage.session.isGuide) this.#addLine({ kind: 'invitation', line: createLine(false), roomId, roomName });
    else this.#addLine({ kind: roomId > 0 ? 'invitationSent' : 'invitationFailed', line: createLine(true) });
  }

  showTyping(isPartnerTyping: boolean): void {
    this.#changeSession(() => ({ isPartnerTyping }));
  }

  end(end: HelpEnd): void {
    if (this.#stage?.kind === 'running') this.enter({ kind: 'ended', session: this.#stage.session, end });
  }

  detach(): void {
    const stage = this.#stage;
    if (!stage || REVIEW_KINDS.has(stage.kind) || LASTING_KINDS.has(stage.kind)) return;
    const isRated = stage.kind === 'ended' && !stage.session.isGuide && stage.end !== 'interrupted';
    if (isRated) this.enter({ kind: 'thanked' });
    else this.leave();
  }

  detachReview(): void {
    if (this.#stage && REVIEW_KINDS.has(this.#stage.kind) && this.#stage.kind !== 'decided') this.leave();
  }

  countVotes(votes: readonly GuardianVote[]): void {
    if (this.#stage?.kind === 'counting') this.enter({ ...this.#stage, votes });
  }

  #addLine(line: HelpLine): void {
    this.#changeSession(({ lines }) => ({ lines: [...lines, line].slice(-MOST_HELP_LINES) }));
  }

  #changeSession(change: (session: HelpSession) => Partial<HelpSession>): void {
    const stage = this.#stage;
    if (stage?.kind !== 'running') return;
    this.enter({ ...stage, session: { ...stage.session, ...change(stage.session) } });
  }
}
