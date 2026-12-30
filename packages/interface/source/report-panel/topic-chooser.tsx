import type { Reports } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { describeTopic, describeTopicGroup } from '../describe-topic.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './topic-chooser.module.css';

interface TopicChooserProps {
  readonly reports: Reports;
  readonly loadTopicTexts: SafetyControls['loadTopicTexts'];
  readonly onChoose: (topicId: number) => void;
}

export const TopicChooser = (props: TopicChooserProps) => {
  const readText = useWindowTexts();
  const [groupName, setGroupName] = createSignal('');
  const groups = followSource(props.reports, ({ topicGroups }) => topicGroups);
  const texts = createMemo(() => props.loadTopicTexts());
  const chosenGroup = () => groups().find(({ name }) => name === groupName());
  const titleTopic = (topicId: number): string => describeTopic(topicId, groups(), texts());
  return (
    <>
      <p>{readText('help.cfh.pick.topic')}</p>
      <div class={styles['topics']}>
        <Show
          when={chosenGroup()}
          fallback={
            <For each={groups()}>
              {({ name }) => (
                <button class={styles['topic']} type="button" onClick={() => setGroupName(name)}>
                  {describeTopicGroup(name, texts())}
                </button>
              )}
            </For>
          }
        >
          {(group) => (
            <For each={group().topics}>
              {({ id }) => (
                <button class={styles['topic']} type="button" onClick={() => props.onChoose(id)}>
                  {titleTopic(id)}
                </button>
              )}
            </For>
          )}
        </Show>
      </div>
      <Show when={chosenGroup()}>
        <div>
          <PushButton onPress={() => setGroupName('')}>{readText('generic.back')}</PushButton>
        </div>
      </Show>
    </>
  );
};
