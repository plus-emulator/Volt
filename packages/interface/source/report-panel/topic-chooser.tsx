import type { Reports } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { describeTopic, describeTopicGroup } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { LargeButton } from '../large-button/large-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './topic-chooser.module.css';

interface TopicChooserProps {
  readonly reports: Reports;
  readonly loadTopicTexts: SafetyControls['loadTopicTexts'];
  readonly isRoom: boolean;
  readonly onBack: (() => void) | undefined;
  readonly onChoose: (topicId: number) => void;
}

interface Choice {
  readonly title: string;
  readonly choose: () => void;
}

const ROOM_TOPIC_ID = 34;

export const TopicChooser = (props: TopicChooserProps) => {
  const readText = useWindowTexts();
  const [groupName, setGroupName] = createSignal('');
  const groups = followSource(props.reports, ({ topicGroups }) => topicGroups);
  const texts = createMemo(() => props.loadTopicTexts());
  const chosenTopics = () => {
    const topics = groups().flatMap((group) => (props.isRoom || group.name === groupName() ? group.topics : []));
    const roomTopics = props.isRoom ? topics.filter(({ id }) => id === ROOM_TOPIC_ID) : [];
    return roomTopics.length > 0 ? roomTopics : topics;
  };
  const choices = createMemo((): readonly Choice[] =>
    chosenTopics().length > 0
      ? chosenTopics().map(({ id }) => ({
          title: describeTopic(id, groups(), texts()),
          choose: () => props.onChoose(id),
        }))
      : groups().map(({ name }) => ({
          title: describeTopicGroup(name, texts()),
          choose: () => setGroupName(name),
        })),
  );
  const goBack = () => (groupName() === '' ? props.onBack : () => setGroupName(''));
  return (
    <div class={styles['chooser']}>
      <p class={styles['advice']}>{readText('help.cfh.pick.topic')}</p>
      <div class={styles['topics']}>
        <For each={choices()}>
          {({ choose, title }) => (
            <LargeButton color="red" onPress={choose}>
              {title}
            </LargeButton>
          )}
        </For>
      </div>
      <Show when={goBack()}>
        {(leave) => (
          <div class={styles['back']}>
            <LargeButton color="gray" onPress={() => leave()()}>
              {readText('generic.back')}
            </LargeButton>
          </div>
        )}
      </Show>
    </div>
  );
};
