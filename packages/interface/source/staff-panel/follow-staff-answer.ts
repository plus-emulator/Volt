import type { StaffAnswer, StaffDesk } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';

export const followStaffAnswer = (desk: StaffDesk, kind: string, id: number) => {
  const latest = followSource(desk, (source) => source.findAnswer(kind, id));
  const answer = createMemo<StaffAnswer | undefined>((shown) => latest() ?? shown);
  return {
    playerRecord: () => {
      const shown = answer();
      return shown?.kind === 'player' ? shown.record : undefined;
    },
    roomRecord: () => {
      const shown = answer();
      return shown?.kind === 'room' ? shown.record : undefined;
    },
    pastVisits: () => {
      const shown = answer();
      return shown?.kind === 'visits' ? shown : undefined;
    },
    classifiedPlayers: () => {
      const shown = answer();
      return shown?.kind === 'classes' ? shown.players : undefined;
    },
    nextSanction: () => {
      const shown = answer();
      return shown && 'sanction' in shown ? shown.sanction : undefined;
    },
    chatLog: () => {
      const shown = answer();
      return shown && 'chats' in shown ? shown : undefined;
    },
  };
};
