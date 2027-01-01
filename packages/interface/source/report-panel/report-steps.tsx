import { type Friends, isEndingContact, type Report, type ReportSubject } from '@volt/world';
import { createSignal, Loading, Match, Show, Switch } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ChatStep } from './chat-step.tsx';
import type { DraftReport } from './create-draft-report.ts';
import { MessageStep } from './message-step.tsx';
import { ReportStep } from './report-step.tsx';
import { TopicChooser } from './topic-chooser.tsx';

interface ReportStepsProps {
  readonly subject: ReportSubject;
  readonly controls: Pick<HotelControls, 'friends' | 'safety'>;
  readonly draft: DraftReport;
  readonly onLeave: () => void;
}

const isEndingFriendship = ({ subject, topicId }: Report, { friendsById }: Friends): boolean =>
  subject.kind !== 'room' && friendsById.has(subject.accountId) && isEndingContact(topicId);

const UnfriendQuestion = (props: { readonly onConfirm: () => void; readonly onClose: () => void }) => {
  const readText = useWindowTexts();
  return (
    <ConfirmationCard
      question={readText('help.cfh.unfriend.confirm.title')}
      consequence={readText('help.cfh.unfriend.confirm.message')}
      confirmTitle={readText('generic.ok')}
      onConfirm={props.onConfirm}
      onClose={props.onClose}
    />
  );
};

export const ReportSteps = (props: ReportStepsProps) => {
  const { commands, loadTopicTexts, reports } = props.controls.safety;
  const [asked, setAsked] = createSignal<Report>();
  const send = (report: Report): void => {
    if (isEndingFriendship(report, props.controls.friends.friends)) setAsked(report);
    else commands.sendReport(report);
  };
  const chooseTopic = (topicId: number): void => {
    if (props.subject.kind === 'photo') send({ subject: props.subject, topicId, text: '', evidence: [] });
    else props.draft.chooseTopic(topicId);
  };
  return (
    <>
      <Switch>
        <Match when={props.draft.page() === 'chat'}>
          <ChatStep draft={props.draft} onBack={props.onLeave} />
        </Match>
        <Match when={props.draft.page() === 'topics'}>
          <Loading>
            <TopicChooser
              reports={reports}
              loadTopicTexts={loadTopicTexts}
              isRoom={props.subject.kind === 'room'}
              onBack={props.draft.firstPage() === 'topics' ? undefined : () => props.draft.setPage('chat')}
              onChoose={chooseTopic}
            />
          </Loading>
        </Match>
        <Match when={props.draft.page() === 'message'}>
          <MessageStep draft={props.draft} />
        </Match>
        <Match when={props.draft.page() === 'summary'}>
          <ReportStep
            name="summary"
            heading="help.cfh.button.send"
            text="help.main.summary"
            onBack={() => props.draft.setPage('message')}
            onContinue={() => send(props.draft.finish())}
          />
        </Match>
      </Switch>
      <Show when={asked()}>
        {(report) => (
          <UnfriendQuestion onConfirm={() => commands.sendReport(report())} onClose={() => setAsked(undefined)} />
        )}
      </Show>
    </>
  );
};
