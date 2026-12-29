import type { ReportSubject } from '@volt/world';
import { createSignal, Loading, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followSource } from '../follow-source.ts';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { EvidenceField } from './evidence-field.tsx';
import { followPresence } from './follow-presence.ts';
import { TopicFields } from './topic-fields.tsx';

interface ReportPanelProps {
  readonly subject: ReportSubject;
  readonly people: Pick<PeopleControls, 'friends' | 'room' | 'safety'>;
}

const LONGEST_TEXT = 253;
const OFFLINE_TEXT = 'The hotel accepts a report about a player only while that player is online.';

const chooseFirstEvidence = (subject: ReportSubject): ReadonlySet<number> =>
  new Set(subject.kind === 'player' && subject.speechId ? [subject.speechId] : []);

export const ReportPanel = (props: ReportPanelProps) => {
  const { chatHistory, commands, loadTopicTexts, reports } = props.people.safety;
  const [topicId, setTopicId] = createSignal(0);
  const [text, setText] = createSignal('');
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(chooseFirstEvidence(props.subject));
  const waitingText = followSource(reports, (source) => source.waitingText);
  const presence = followPresence(props.subject, props.people);
  const evidence = props.subject.kind === 'player' ? chatHistory.listSpeechesOf(props.subject.accountId) : [];

  const findProblem = (): string => {
    if (waitingText() !== undefined) return 'Your last report still waits. Withdraw it under Safety to send another.';
    if (presence() === 'offline') return OFFLINE_TEXT;
    if (topicId() === 0) return 'Choose what is wrong.';
    return text().trim() === '' ? 'Tell the staff what happened.' : '';
  };
  const send = (): void =>
    commands.sendReport({
      subject: props.subject,
      topicId: topicId(),
      text: text().trim(),
      evidence: evidence.filter(({ id }) => chosenIds().has(id)).map((line) => line.text),
    });

  return (
    <Panel
      title={props.subject.kind === 'room' ? 'Report this room' : `Report ${props.subject.name}`}
      onClose={reports.close}
    >
      <PanelBody>
        <EvidenceField evidence={evidence} chosenIds={chosenIds()} onChange={setChosenIds} />
        <Show when={props.subject.kind === 'friend'}>
          <p>The hotel staff cannot read your conversation, so quote what your friend wrote.</p>
        </Show>
        <Loading>
          <TopicFields reports={reports} topicId={topicId()} loadTopicTexts={loadTopicTexts} onChange={setTopicId} />
        </Loading>
        <LabelledField title="What happened?">
          <LongTextField label="What happened?" text={text()} longestText={LONGEST_TEXT} onInput={setText} />
        </LabelledField>
        <p>{findProblem() || (presence() === 'unknown' && OFFLINE_TEXT)}</p>
        <ButtonRow>
          <PushButton onPress={reports.close}>Cancel</PushButton>
          <PushButton isDisabled={findProblem() !== ''} onPress={send}>
            Send report
          </PushButton>
        </ButtonRow>
      </PanelBody>
    </Panel>
  );
};
