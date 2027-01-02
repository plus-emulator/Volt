import { loadHotelParts } from '../hotel-files/hotel-settings.ts';

const TURN_MILLISECONDS = 120_000;

export const followRevision = (startRevision: number, onChange: (revision: number) => void): void => {
  let knownRevision = startRevision;
  const ask = async (): Promise<void> => {
    if (document.hidden) return;
    try {
      const { isTellingPlayers, revision = 0 } = await loadHotelParts();
      if (revision <= knownRevision) return;
      knownRevision = revision;
      if (isTellingPlayers) onChange(revision);
    } catch {
      return;
    }
  };
  setInterval(() => void ask(), TURN_MILLISECONDS);
};
