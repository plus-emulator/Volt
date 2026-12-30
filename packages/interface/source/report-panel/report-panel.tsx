import type { Report, ReportSubject } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { PeopleControls } from '../people-controls.ts';
import { ChatReportPanel } from './chat-report-panel.tsx';
import { MessagePanel } from './message-panel.tsx';

interface ReportPanelProps {
  readonly subject: ReportSubject;
  readonly people: Pick<PeopleControls, 'friends' | 'room' | 'safety'>;
}

type Draft = Pick<Report, 'topicId' | 'text'>;

export const ReportPanel = (props: ReportPanelProps) => {
  const [draft, setDraft] = createSignal<Draft>();
  const reportedPlayer = () => (props.subject.kind === 'player' ? props.subject : undefined);
  const write = (topicId: number, text: string): void => {
    const player = reportedPlayer();
    if (player && props.people.safety.chatHistory.listSpeechesOf(player.accountId).length > 0) {
      setDraft({ topicId, text });
      return;
    }
    props.people.safety.commands.sendReport({ subject: props.subject, topicId, text, evidence: [] });
  };
  const chatReport = createMemo(() => {
    const player = reportedPlayer();
    const written = draft();
    return player && written ? { player, written } : undefined;
  });
  return (
    <Show when={chatReport()} fallback={<MessagePanel subject={props.subject} people={props.people} onWrite={write} />}>
      {(report) => (
        <ChatReportPanel subject={report().player} draft={report().written} controls={props.people.safety} />
      )}
    </Show>
  );
};
