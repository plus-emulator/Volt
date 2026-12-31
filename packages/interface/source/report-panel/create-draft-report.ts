import type { ChatHistory, Report, ReportSubject } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { chooseEvidence } from './choose-evidence.ts';

export type ReportPage = 'players' | 'chat' | 'topics' | 'message' | 'summary';

export const createDraftReport = (chatHistory: ChatHistory, subject: Accessor<ReportSubject>) => {
  const firstPage = (): ReportPage => (subject().kind === 'player' ? 'chat' : 'topics');
  const [page, setPage] = createSignal<ReportPage>(firstPage);
  const [topicId, setTopicId] = createSignal(0);
  const [text, setText] = createSignal('');
  const evidence = chooseEvidence(chatHistory, subject);
  const chooseTopic = (chosenId: number): void => {
    setTopicId(chosenId);
    setPage('message');
  };
  const finish = (): Report => {
    const chosen = evidence.listChosen();
    const reported = subject();
    const roomId = chosen[0]?.roomId;
    return {
      subject: reported.kind === 'player' && roomId !== undefined ? { ...reported, roomId } : reported,
      topicId: topicId(),
      text: text().trim(),
      evidence: chosen.map((line) => line.text),
    };
  };
  return { evidence, firstPage, page, setPage, topicId, chooseTopic, text, setText, finish };
};

export type DraftReport = ReturnType<typeof createDraftReport>;
