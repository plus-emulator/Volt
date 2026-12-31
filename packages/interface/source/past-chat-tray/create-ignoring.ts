import type { PastSpeech, Player } from '@volt/world';
import { createSignal } from 'solid-js';
import { asSpeech, type PastLine } from '../past-lines/past-lines.ts';

export const createIgnoring = (player: Player) => {
  const [chosen, setChosen] = createSignal<PastSpeech>();
  const [isAsking, setIsAsking] = createSignal(false);
  const canIgnore = ({ speaker: { accountId, kind } }: PastSpeech): boolean =>
    kind === 'player' && accountId !== player.details?.id && !player.ignoredIds.has(accountId);
  const choose = (line: PastLine): void => {
    const speech = asSpeech(line);
    setChosen(speech && canIgnore(speech) ? speech : undefined);
  };
  const ask = (): void => {
    setIsAsking(true);
  };
  const forget = (): void => {
    setIsAsking(false);
    setChosen(undefined);
  };
  return { chosen, choose, isAsking, ask, forget };
};
