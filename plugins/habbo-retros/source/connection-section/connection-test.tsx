import { LookButton, type PluginApi } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import { askTest, type SaveRequest, type TestAnswer } from '../generated/messages.ts';
import { type Status, StatusLine } from '../status-line/status-line.tsx';
import styles from './connection-test.module.css';

interface ConnectionTestProps {
  readonly draft: SaveRequest;
  readonly hotel: PluginApi;
}

const describeAnswer = (text: PluginApi['text'], answer: TestAnswer | undefined): string => {
  if (!answer) return text('setup.error.no_answer');
  const { error, message, ok, server } = answer;
  if (error === 'wrong_slug') return text('setup.error.wrong_slug', { slug: message });
  if (!ok || !server) return `${text(`setup.error.${error}`)} ${message}`;
  const { name, rank, status, votesToday } = server;
  if (status === 'pending') return text('setup.test_review', { name });
  return text(rank === 0 ? 'setup.test_no_rank' : 'setup.test_ok', { name, rank, votes: votesToday, status });
};

export const ConnectionTest = (props: ConnectionTestProps) => {
  const { messages, text } = props.hotel;
  const [outcome, setOutcome] = createSignal<Status>();
  const [isTesting, setIsTesting] = createSignal(false);
  const test = async (): Promise<void> => {
    const { apiKey, slug } = props.draft;
    setIsTesting(true);
    setOutcome({ tone: 'busy', text: text('loading') });
    const answer = await messages.ask(askTest({ apiKey, slug }));
    setOutcome({ tone: answer?.ok ? 'good' : 'bad', text: describeAnswer(text, answer) });
    setIsTesting(false);
  };
  return (
    <div class={styles['test']}>
      <LookButton look="plain" isDisabled={isTesting()} onPress={() => void test()}>
        {text('setup.test')}
      </LookButton>
      <Show when={outcome()}>{(status) => <StatusLine status={status()} />}</Show>
    </div>
  );
};
