import { type ConversationLine, createEventLine } from './conversations.ts';
import type { GuardianVote, HelpEnd, HelpLine, HelpPartner, HelpSession, HelpStage, ReviewStage } from './help-desk.ts';

type Stage = HelpStage | undefined;

const MOST_HELP_LINES = 200;

const REVIEW_KINDS: ReadonlySet<HelpStage['kind']> = new Set<ReviewStage['kind']>([
  'reviewOffered',
  'gathering',
  'voting',
  'counting',
  'decided',
]);

const LASTING_KINDS: ReadonlySet<HelpStage['kind']> = new Set<HelpStage['kind']>(['thanked', 'refused', 'failed']);

const createLine = (isOwn: boolean, text = ''): ConversationLine => ({ ...createEventLine('message', text), isOwn });

const changeSession = (stage: Stage, change: (session: HelpSession) => Partial<HelpSession>): Stage =>
  stage?.kind === 'running' ? { ...stage, session: { ...stage.session, ...change(stage.session) } } : stage;

const addLine = (stage: Stage, line: HelpLine): Stage =>
  changeSession(stage, ({ lines }) => ({ lines: [...lines, line].slice(-MOST_HELP_LINES) }));

export const startHelp = (stage: Stage, asker: HelpPartner, guide: HelpPartner): Stage => {
  if (stage?.kind !== 'waiting' && stage?.kind !== 'offered') return stage;
  const isGuide = stage.kind === 'offered';
  const { request } = stage;
  return {
    kind: 'running',
    session: {
      isGuide,
      request,
      partner: isGuide ? asker : guide,
      lines:
        isGuide || request.kind === 'question' ? [{ kind: 'speech', line: createLine(!isGuide, request.text) }] : [],
      isPartnerTyping: false,
    },
  };
};

export const missAsker = (stage: Stage): Stage => addLine(stage, { kind: 'askerOutside', line: createLine(true) });

export const hearHelp = (stage: Stage, text: string, senderId: number): Stage => {
  if (stage?.kind !== 'running') return stage;
  return addLine(stage, { kind: 'speech', line: createLine(senderId !== stage.session.partner.accountId, text) });
};

export const receiveInvitation = (stage: Stage, roomId: number, roomName: string): Stage => {
  if (stage?.kind !== 'running') return stage;
  return addLine(
    stage,
    stage.session.isGuide
      ? { kind: roomId > 0 ? 'invitationSent' : 'invitationFailed', line: createLine(true) }
      : { kind: 'invitation', line: createLine(false), roomId, roomName },
  );
};

export const showTyping = (stage: Stage, isPartnerTyping: boolean): Stage =>
  changeSession(stage, () => ({ isPartnerTyping }));

export const endHelp = (stage: Stage, end: HelpEnd): Stage =>
  stage?.kind === 'running' ? { kind: 'ended', session: stage.session, end } : stage;

export const detachHelp = (stage: Stage): Stage => {
  if (!stage || REVIEW_KINDS.has(stage.kind) || LASTING_KINDS.has(stage.kind)) return stage;
  const isRated = stage.kind === 'ended' && !stage.session.isGuide && stage.end !== 'interrupted';
  return isRated ? { kind: 'thanked' } : undefined;
};

export const detachReview = (stage: Stage): Stage =>
  stage && REVIEW_KINDS.has(stage.kind) && stage.kind !== 'decided' ? undefined : stage;

export const countVotes = (stage: Stage, votes: readonly GuardianVote[]): Stage =>
  stage?.kind === 'counting' ? { ...stage, votes } : stage;
