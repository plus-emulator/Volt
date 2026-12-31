import type { ChatHistory, PastSpeech, ReportSubject } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';

export const chooseEvidence = (chatHistory: ChatHistory, subject: Accessor<ReportSubject>) => {
  const player = () => {
    const chosen = subject();
    return chosen.kind === 'player' ? chosen : undefined;
  };
  const speeches = createMemo(() => {
    const reported = player();
    return reported ? chatHistory.listSpeechesOf(reported.accountId) : [];
  });
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(() => {
    const speechId = player()?.speechId;
    return new Set(speechId === undefined ? [] : [speechId]);
  });
  const listChosen = (): readonly PastSpeech[] => speeches().filter(({ id }) => chosenIds().has(id));
  const toggle = ({ id, roomId }: PastSpeech): void => {
    const chosenInRoom = listChosen().filter((speech) => speech.roomId === roomId);
    setChosenIds(new Set(chosenInRoom.map((speech) => speech.id)).symmetricDifference(new Set([id])));
  };
  return { speeches, chosenIds, listChosen, toggle };
};
