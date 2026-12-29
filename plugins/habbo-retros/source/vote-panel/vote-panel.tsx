import { type PluginApi, PushButton } from '@volt/plugin-api';
import { createMemo, Loading, Match, Show, Switch } from 'solid-js';
import type { StateMessage } from '../generated/messages.ts';
import { MessageCard } from '../message-card/message-card.tsx';
import type { VoteFlow } from '../vote-flow.ts';
import { VoteGranted } from '../vote-granted/vote-granted.tsx';
import { VoteOffer } from '../vote-offer/vote-offer.tsx';
import { VotePage } from '../vote-page/vote-page.tsx';
import { VoteProblem } from '../vote-problem/vote-problem.tsx';
import styles from './vote-panel.module.css';

interface VotePanelProps {
  readonly state: StateMessage | undefined;
  readonly flow: VoteFlow;
  readonly isPreview: boolean;
  readonly hotel: PluginApi;
  readonly onClose: () => void;
  readonly onSnooze: () => void;
}

export const VotePanel = (props: VotePanelProps) => {
  const { text } = props.hotel;
  const describe = createMemo(() => props.hotel.loadRewardDescriber());
  const configuredState = () => (props.state?.configured ? props.state : undefined);
  const page = () => {
    const view = props.flow.view();
    return view.kind === 'page' ? view : undefined;
  };
  const granted = () => {
    const view = props.flow.view();
    return view.kind === 'granted' ? view.answer : undefined;
  };
  const problem = () => {
    const view = props.flow.view();
    return view.kind === 'problem' ? view.code : undefined;
  };
  return (
    <div class={styles['vote']}>
      <Loading>
        <Switch
          fallback={
            <Show when={configuredState()} fallback={<VoteProblem code="NotConfigured" {...props} />}>
              {(state) => <VoteOffer {...props} state={state()} describe={describe()} />}
            </Show>
          }
        >
          <Match when={page()}>{(shown) => <VotePage url={shown().url} flow={props.flow} hotel={props.hotel} />}</Match>
          <Match when={granted()}>
            {(answer) => (
              <VoteGranted answer={answer()} describe={describe()} hotel={props.hotel} onClose={props.onClose} />
            )}
          </Match>
          <Match when={problem()}>{(code) => <VoteProblem {...props} code={code()} />}</Match>
          <Match when={props.flow.view().kind === 'checking'}>
            <MessageCard title={text('checking')} text="" />
          </Match>
          <Match when={props.flow.view().kind === 'tab'}>
            <MessageCard title={text('tab.title')} text={text('tab.text')}>
              <PushButton onPress={() => void props.flow.voteInTab()}>{text('tab.again')}</PushButton>
              <PushButton onPress={props.flow.goBack}>{text('back')}</PushButton>
            </MessageCard>
          </Match>
        </Switch>
      </Loading>
    </div>
  );
};
