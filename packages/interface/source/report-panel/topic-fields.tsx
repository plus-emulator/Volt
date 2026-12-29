import type { Reports } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { describeTopic, describeTopicGroup } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';

interface TopicFieldsProps {
  readonly reports: Reports;
  readonly topicId: number;
  readonly loadTopicTexts: SafetyControls['loadTopicTexts'];
  readonly onChange: (topicId: number) => void;
}

const NO_TOPIC = 0;

export const TopicFields = (props: TopicFieldsProps) => {
  const [groupName, setGroupName] = createSignal('');
  const groups = followSource(props.reports, ({ topicGroups }) => topicGroups);
  const texts = createMemo(() => props.loadTopicTexts());
  const topics = () => groups().find(({ name }) => name === groupName())?.topics ?? [];
  const chooseGroup = (name: string): void => {
    setGroupName(name);
    props.onChange(NO_TOPIC);
  };
  return (
    <>
      <SelectField
        title="What is wrong?"
        options={groups().map(({ name }) => ({ value: name, title: describeTopicGroup(name, texts()) }))}
        value={groupName()}
        onChange={chooseGroup}
      />
      <Show when={topics().length > 0}>
        <SelectField
          title="What exactly?"
          options={topics().map(({ id }) => ({ value: id, title: describeTopic(id, groups(), texts()) }))}
          value={props.topicId}
          onChange={props.onChange}
        />
      </Show>
    </>
  );
};
