import { ENTRY_STAGES, type RoomCompetition, VOTE_ACCESSES } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

export const applyCompetitionPacket = createPanelApplier<RoomCompetition>({
  competitionEntryAnswered: (competition, { missingClassNames, result, ...entry }) => {
    const stage = ENTRY_STAGES[result];
    if (stage) competition.invite({ ...entry, kind: 'entry', stage, missingClassNames: new Set(missingClassNames) });
  },
  competitionVotingDescribed: (competition, { access, ...vote }) => {
    const voteAccess = VOTE_ACCESSES[access];
    if (voteAccess) competition.invite({ ...vote, kind: 'vote', access: voteAccess });
  },
  competitionEntryDescribed: (competition, { isEntered, roomId }) =>
    competition.noteEntry(isEntered ? roomId : undefined),
});
