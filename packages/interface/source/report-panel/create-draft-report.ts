import type { Report, ReportSubject } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { chooseEvidence, type EvidenceSources } from './choose-evidence.ts';

export type ReportPage = 'players' | 'chat' | 'topics' | 'message' | 'summary';

export const createDraftReport = (sources: EvidenceSources, subject: Accessor<ReportSubject>) => {
  const hasLines = () => subject().kind === 'player' || subject().kind === 'friend';
  const firstPage = (): ReportPage => (hasLines() ? 'chat' : 'topics');
  const [page, setPage] = createSignal<ReportPage>(firstPage);
  const [topicId, setTopicId] = createSignal(0);
  const [text, setText] = createSignal('');
  const evidence = chooseEvidence(sources, subject);
  const chooseTopic = (chosenId: number): void => {
    setTopicId(chosenId);
    setPage('message');
  };
  const finish = (): Report => {
    const reported = subject();
    const roomId = evidence.findRoomId();
    return {
      subject: reported.kind === 'player' && roomId !== undefined ? { ...reported, roomId } : reported,
      topicId: topicId(),
      text: text().trim(),
      evidence: evidence.listChosen().map((line) => line.text),
    };
  };
  return { evidence, firstPage, page, setPage, topicId, chooseTopic, text, setText, finish };
};

export type DraftReport = ReturnType<typeof createDraftReport>;
