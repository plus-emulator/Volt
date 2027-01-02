import {
  COMPETITION_ROOMS,
  type CompetitionEntry,
  type CompetitionVote,
  ENTRY_STAGES,
  VOTE_ACCESSES,
} from '@volt/world';
import type { CompetitionCardProps } from './competition-card.tsx';

type Step = (() => void) | undefined;
type StageSteps = Readonly<Partial<Record<CompetitionEntry['stage'], Step>>>;

interface InvitationSteps {
  readonly act: Step;
  readonly followHint: Step;
}

interface CompetitionSteps {
  readonly answerNumber: () => number;
  readonly isEntered: () => boolean;
  readonly hasButtonHint: () => boolean;
  readonly act: () => Step;
  readonly followHint: () => Step;
}

const TALENT_LINK = 'talent/open/citizenship';
const NAVIGATOR_LINK = 'navigator/search';

export const createCompetitionSteps = (
  props: CompetitionCardProps,
  readShopPages: () => Readonly<Record<string, string>>,
): CompetitionSteps => {
  const { campaigns, links, navigator } = props.controls;
  const { competitionCommands: commands } = campaigns;
  const openShop = (code: string): Step => {
    const page = readShopPages()[code];
    return page === undefined ? undefined : () => links.follow(`catalog/open/${page}`);
  };
  const findVoteSteps = (vote: CompetitionVote): InvitationSteps => {
    if (vote.access === 'perkMissing') return { act: undefined, followHint: () => links.follow(TALENT_LINK) };
    if (vote.access !== 'allowed') return { act: undefined, followHint: undefined };
    return {
      act: vote.votesLeft > 0 ? () => commands.vote(vote.code) : undefined,
      followHint: () => navigator.browsing.browse(`${vote.competitionId}/0`, COMPETITION_ROOMS),
    };
  };
  const findEntrySteps = ({ code, stage }: CompetitionEntry): InvitationSteps => {
    const acts: StageSteps = {
      entered: commands.close,
      open: () => commands.enter(code, 'submit'),
      confirming: () => commands.enter(code, 'confirm'),
      rulesUnread: () => commands.enter(code, 'acceptRules'),
      roomTooOld: () => links.follow(NAVIGATOR_LINK),
    };
    const hints: StageSteps = {
      entered: navigator.leaveRoom,
      open: navigator.leaveRoom,
      rulesUnread: navigator.leaveRoom,
      furnitureMissing: openShop(code),
    };
    return { act: acts[stage], followHint: hints[stage] };
  };
  const findSteps = (): InvitationSteps =>
    props.invitation.kind === 'vote' ? findVoteSteps(props.invitation) : findEntrySteps(props.invitation);
  return {
    answerNumber: () =>
      props.invitation.kind === 'vote'
        ? VOTE_ACCESSES.indexOf(props.invitation.access)
        : ENTRY_STAGES.indexOf(props.invitation.stage),
    isEntered: () => props.invitation.kind === 'entry' && props.invitation.stage === 'entered',
    hasButtonHint: () => props.invitation.kind === 'entry' || props.invitation.access === 'allowed',
    act: () => findSteps().act,
    followHint: () => findSteps().followHint,
  };
};
