import { createMemo } from 'solid-js';
import { describeTopic } from '../describe-topic.ts';
import { SelectField } from '../select-field/select-field.tsx';
import type { StaffWindowProps } from './staff-window-props.ts';

interface TopicFieldProps extends StaffWindowProps {
  readonly topicId: number;
  readonly onChange: (topicId: number) => void;
}

export const TopicField = (props: TopicFieldProps) => {
  const { safety } = props.controls;
  const texts = createMemo(() => safety.loadTopicTexts());
  const topics = () =>
    safety.reports.topicGroups
      .flatMap((group) => group.topics)
      .map(({ id }) => ({ value: id, title: describeTopic(id, safety.reports.topicGroups, texts()) }));
  return (
    <SelectField title="CFH topic:" isTitleHidden options={topics()} value={props.topicId} onChange={props.onChange} />
  );
};
