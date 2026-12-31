import type { ChatHistory, PastSpeech } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';

export interface Suspect {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly roomId: number;
  readonly roomName: string;
}

export const followSuspects = (chatHistory: ChatHistory, ownAccountId: () => number | undefined) => {
  const speeches = followSource(chatHistory, (history) => history.speeches);
  const roomEntries = followSource(chatHistory, (history) => history.roomEntries);
  let knownSuspects = new Map<string, Suspect>();
  return createMemo(() => {
    const roomNames = new Map(roomEntries().map(({ roomId, name }) => [roomId, name]));
    const latestSpeeches = new Map<number, PastSpeech>();
    for (const speech of speeches()) {
      const { kind, accountId } = speech.speaker;
      if (kind === 'player' && accountId !== ownAccountId()) latestSpeeches.set(accountId, speech);
    }
    const found = new Map<string, Suspect>();
    for (const { roomId, speaker } of latestSpeeches.values()) {
      const roomName = roomNames.get(roomId) ?? '';
      const key = `${speaker.accountId} ${speaker.name} ${speaker.figure} ${roomId} ${roomName}`;
      found.set(key, knownSuspects.get(key) ?? { ...speaker, roomId, roomName });
    }
    knownSuspects = found;
    return [...found.values()].toReversed();
  });
};
