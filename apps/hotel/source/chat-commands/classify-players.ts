import type { ControlSources } from '../controls/hotel-controls.ts';

const WHOLE_HOTEL = 'hotel';

export const classifyPlayers = ({ session, stage }: ControlSources, word: string, nextWord: string): void => {
  const isWholeHotel = word.toLowerCase() === WHOLE_HOTEL;
  stage.staff.windows.open({ kind: 'classes' });
  session.panelCommands.staff.classifyPlayers(isWholeHotel ? 'hotel' : 'room', isWholeHotel ? nextWord : word);
};
