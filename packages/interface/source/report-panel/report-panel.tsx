import type { ReportSubject } from '@volt/world';
import { createSignal, Loading, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { followPresence } from './follow-presence.ts';
import { ReportForm } from './report-form.tsx';
import styles from './report-panel.module.css';
import { SubjectBand } from './subject-band.tsx';
import { TopicChooser } from './topic-chooser.tsx';

interface ReportPanelProps {
  readonly subject: ReportSubject;
  readonly people: Pick<PeopleControls, 'friends' | 'room' | 'safety'>;
}

const WAITING_TEXT =
  "We've not gotten round to answering your previous call yet. To make a new one, please delete the old one under Help.";
const OFFLINE_TEXT = 'The hotel accepts a report about a player only while that player is online.';

export const ReportPanel = (props: ReportPanelProps) => {
  const { loadTopicTexts, reports } = props.people.safety;
  const [topicId, setTopicId] = createSignal<number | undefined>();
  const waitingText = followSource(reports, (source) => source.waitingText);
  const presence = followPresence(props.subject, props.people);
  return (
    <Panel title="Call for help" rules={{ place: 'center', dragArea: 'none' }} onClose={reports.close}>
      <PanelBody>
        <SubjectBand subject={props.subject} />
        <Loading>
          <Switch fallback={<TopicChooser reports={reports} loadTopicTexts={loadTopicTexts} onChoose={setTopicId} />}>
            <Match when={waitingText() !== undefined}>
              <p class={styles['problem']}>{WAITING_TEXT}</p>
            </Match>
            <Match when={presence() === 'offline'}>
              <p class={styles['problem']}>{OFFLINE_TEXT}</p>
            </Match>
            <Match when={topicId()}>
              {(chosenId) => (
                <ReportForm
                  subject={props.subject}
                  topicId={chosenId()}
                  controls={props.people.safety}
                  onChangeTopic={() => setTopicId(undefined)}
                />
              )}
            </Match>
          </Switch>
        </Loading>
        <Show when={presence() === 'unknown'}>
          <p>{OFFLINE_TEXT}</p>
        </Show>
      </PanelBody>
    </Panel>
  );
};
