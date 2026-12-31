import type { StaffDesk } from '@volt/world';
import { followSource } from '../follow-source.ts';

export const followStaffAnswer = (desk: StaffDesk, kind: string, id: number) => {
  const answer = followSource(desk, (source) => source.findAnswer(kind, id));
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
    chatLog: () => {
      const shown = answer();
      return shown && 'chats' in shown ? shown : undefined;
    },
  };
};
