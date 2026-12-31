import type { ChatHistory, PastSpeech, ReportSubject } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';

export type ReportedPlayer = Extract<ReportSubject, { readonly kind: 'player' }>;

export const chooseEvidence = (chatHistory: ChatHistory, subject: Accessor<ReportedPlayer>) => {
  const speeches = createMemo(() => chatHistory.listSpeechesOf(subject().accountId));
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(() => {
    const { speechId } = subject();
    return new Set(speechId === undefined ? [] : [speechId]);
  });
  const listChosen = (): readonly PastSpeech[] => speeches().filter(({ id }) => chosenIds().has(id));
  const toggle = ({ id, roomId }: PastSpeech): void => {
    const chosenInRoom = listChosen().filter((speech) => speech.roomId === roomId);
    setChosenIds(new Set(chosenInRoom.map((speech) => speech.id)).symmetricDifference(new Set([id])));
  };
  return { speeches, chosenIds, listChosen, toggle };
};
