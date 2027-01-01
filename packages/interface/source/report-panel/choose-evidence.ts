import type { ReportSubject } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';

export interface EvidenceLine {
  readonly id: number;
  readonly text: string;
  readonly roomId?: number;
  readonly figure?: string;
}

export type EvidenceSources = Pick<HotelControls, 'friends' | 'safety'>;

const listFriendLines = ({ friends }: EvidenceSources, friendId: number): readonly EvidenceLine[] => {
  const { figure } = friends.friends.friendsById.get(friendId) ?? {};
  return friends.conversations
    .find(friendId)
    .lines.filter(({ isOwn, kind, text }) => kind === 'message' && !isOwn && text !== '')
    .map(({ text }, id) => ({ id, text, ...(figure && { figure }) }));
};

const listLines = (sources: EvidenceSources, subject: ReportSubject): readonly EvidenceLine[] => {
  if (subject.kind === 'friend') return listFriendLines(sources, subject.accountId);
  if (subject.kind !== 'player') return [];
  return sources.safety.chatHistory
    .listSpeechesOf(subject.accountId)
    .map(({ id, roomId, speaker, text }) => ({ id, roomId, text, figure: speaker.figure }));
};

export const chooseEvidence = (sources: EvidenceSources, subject: Accessor<ReportSubject>) => {
  const lines = createMemo(() => listLines(sources, subject()));
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(() => {
    const chosen = subject();
    return new Set(chosen.kind === 'player' && chosen.speechId !== undefined ? [chosen.speechId] : []);
  });
  const listChosen = (): readonly EvidenceLine[] => lines().filter(({ id }) => chosenIds().has(id));
  const findRoomId = (): number | undefined => {
    const lastChosenId = [...chosenIds()].at(-1);
    return lines().find(({ id }) => id === lastChosenId)?.roomId;
  };
  const toggle = ({ id }: EvidenceLine): void => {
    setChosenIds((chosen) => chosen.symmetricDifference(new Set([id])));
  };
  return { lines, chosenIds, findRoomId, listChosen, toggle };
};
