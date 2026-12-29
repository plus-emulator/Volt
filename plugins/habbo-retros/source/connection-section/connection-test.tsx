import { type PluginApi, PushButton } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import { askTest, type SaveRequest, type TestAnswer } from '../generated/messages.ts';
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
  const [outcome, setOutcome] = createSignal('');
  const [isTesting, setIsTesting] = createSignal(false);
  const test = async (): Promise<void> => {
    const { apiKey, slug } = props.draft;
    setIsTesting(true);
    setOutcome(describeAnswer(text, await messages.ask(askTest({ apiKey, slug }))));
    setIsTesting(false);
  };
  return (
    <div class={styles['test']}>
      <PushButton isDisabled={isTesting()} onPress={() => void test()}>
        {text('setup.test')}
      </PushButton>
      <output>{outcome()}</output>
    </div>
  );
};
