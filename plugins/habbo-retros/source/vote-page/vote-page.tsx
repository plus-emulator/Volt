import { LookButton, type PluginApi } from '@volt/plugin-api';
import { createSignal, onSettled } from 'solid-js';
import { CommandRow } from '../command-row/command-row.tsx';
import type { VoteFlow } from '../vote-flow.ts';
import { listenToFrame } from '../vote-token.ts';
import styles from './vote-page.module.css';

interface VotePageProps {
  readonly url: string;
  readonly flow: VoteFlow;
  readonly hotel: PluginApi;
}

export const VotePage = (props: VotePageProps) => {
  const [frame, setFrame] = createSignal<HTMLIFrameElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    const element = frame();
    return element && listenToFrame(element, props.flow.hasTaken);
  });
  return (
    <div class={styles['page']}>
      <iframe
        ref={setFrame}
        class={styles['frame']}
        src={props.url}
        title="HabboRetros"
        sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
        referrerpolicy="no-referrer"
      />
      <CommandRow>
        <LookButton look="plain" onPress={props.flow.goBack}>
          {props.hotel.text('back')}
        </LookButton>
        <LookButton look="plain" onPress={() => void props.flow.voteInTab()}>
          {props.hotel.text('page.browser')}
        </LookButton>
      </CommandRow>
    </div>
  );
};
