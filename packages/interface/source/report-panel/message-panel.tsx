import type { ReportSubject } from '@volt/world';
import { createSignal, Loading, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { followPresence } from './follow-presence.ts';
import { ReportForm } from './report-form.tsx';
import styles from './report-panel.module.css';
import { SubjectBand } from './subject-band.tsx';
import { TopicChooser } from './topic-chooser.tsx';

interface MessagePanelProps {
  readonly subject: ReportSubject;
  readonly people: Pick<PeopleControls, 'friends' | 'room' | 'safety'>;
  readonly onWrite: (topicId: number, text: string) => void;
}

const OFFLINE_TEXT = 'The hotel accepts a report about a player only while that player is online.';

export const MessagePanel = (props: MessagePanelProps) => {
  const readText = useWindowTexts();
  const { loadTopicTexts, reports } = props.people.safety;
  const [topicId, setTopicId] = createSignal<number | undefined>();
  const waitingText = followSource(reports, (source) => source.waitingText);
  const presence = followPresence(props.subject, props.people);
  return (
    <Panel title={readText('help.button.cfh')} rules={{ place: 'center', dragArea: 'none' }} onClose={reports.close}>
      <PanelBody>
        <SubjectBand subject={props.subject} />
        <Loading>
          <Switch fallback={<TopicChooser reports={reports} loadTopicTexts={loadTopicTexts} onChoose={setTopicId} />}>
            <Match when={waitingText() !== undefined}>
              <p class={styles['problem']}>{readText('help.cfh.error.pending')}</p>
            </Match>
            <Match when={presence() === 'offline'}>
              <p class={styles['problem']}>{OFFLINE_TEXT}</p>
            </Match>
            <Match when={topicId()}>
              {(chosenId) => (
                <ReportForm
                  subject={props.subject}
                  onChangeTopic={() => setTopicId(undefined)}
                  onWrite={(text) => props.onWrite(chosenId(), text)}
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
