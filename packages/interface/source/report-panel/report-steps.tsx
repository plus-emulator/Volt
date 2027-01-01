import type { ReportSubject } from '@volt/world';
import { Loading, Match, Show, Switch } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { ChatStep } from './chat-step.tsx';
import type { DraftReport } from './create-draft-report.ts';
import { followPresence } from './follow-presence.ts';
import { MessageStep } from './message-step.tsx';
import styles from './report-panel.module.css';
import { ReportStep } from './report-step.tsx';
import { TopicChooser } from './topic-chooser.tsx';

interface ReportStepsProps {
  readonly subject: ReportSubject;
  readonly controls: Pick<HotelControls, 'friends' | 'room' | 'safety'>;
  readonly draft: DraftReport;
}

const OFFLINE_TEXT = 'The hotel accepts a report about a player only while that player is online.';

export const ReportSteps = (props: ReportStepsProps) => {
  const { commands, loadTopicTexts, reports } = props.controls.safety;
  const presence = followPresence(props.subject, props.controls);
  return (
    <Switch>
      <Match when={presence() === 'offline'}>
        <p class={styles['problem']}>{OFFLINE_TEXT}</p>
      </Match>
      <Match when={props.draft.page() === 'chat'}>
        <ChatStep draft={props.draft} />
      </Match>
      <Match when={props.draft.page() === 'topics'}>
        <Loading>
          <TopicChooser
            reports={reports}
            loadTopicTexts={loadTopicTexts}
            isRoom={props.subject.kind === 'room'}
            onBack={props.draft.firstPage() === 'topics' ? undefined : () => props.draft.setPage('chat')}
            onChoose={props.draft.chooseTopic}
          />
        </Loading>
      </Match>
      <Match when={props.draft.page() === 'message'}>
        <MessageStep subject={props.subject} draft={props.draft} />
      </Match>
      <Match when={props.draft.page() === 'summary'}>
        <ReportStep
          name="summary"
          heading="help.cfh.button.send"
          text="help.main.summary"
          onBack={() => props.draft.setPage('message')}
          onContinue={() => commands.sendReport(props.draft.finish())}
        >
          <Show when={presence() === 'unknown'}>
            <p class={styles['hint']}>{OFFLINE_TEXT}</p>
          </Show>
        </ReportStep>
      </Match>
    </Switch>
  );
};
