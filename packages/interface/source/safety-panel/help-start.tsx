import type { ChatHistory, Player } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LargeButton } from '../large-button/large-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpChoice } from './help-choice.tsx';
import { HelpLinks } from './help-links.tsx';
import { MisbehaviorChoice } from './misbehavior-choice.tsx';
import styles from './safety-panel.module.css';
import type { SafetyPage } from './safety-tab.ts';

export type HelpWindow = 'habbo-way' | 'licenses' | 'own-reports' | 'own-sanctions' | 'safety-booklet';

export interface HelpStartProps {
  readonly chatHistory: ChatHistory;
  readonly player: Player;
  readonly faqUrl: string | undefined;
  readonly onChoose: (page: SafetyPage) => void;
  readonly onOpen: (name: HelpWindow) => void;
}

export const HelpStart = (props: HelpStartProps) => {
  const readText = useWindowTexts();
  const [isInstructing, setIsInstructing] = createSignal(false);
  return (
    <div class={styles['start']}>
      <strong class={styles['heading']}>{readText('help.main.frame.title')}</strong>
      <div class={styles['welcome']}>
        <ArtIcon name="help-duck" title="" />
        <p class={styles['text']}>
          {readText(isInstructing() ? 'help.main.self.description' : 'help.main.frame.description')}
        </p>
      </div>
      <div class={styles['choices']}>
        <Show
          when={isInstructing()}
          fallback={
            <>
              <HelpChoice onPress={() => setIsInstructing(true)}>{readText('help.main.help.title')}</HelpChoice>
              <MisbehaviorChoice
                chatHistory={props.chatHistory}
                player={props.player}
                onPick={() => props.onChoose('player')}
              />
              <HelpChoice onPress={() => props.onChoose('bully')}>{readText('help.main2.bully.button')}</HelpChoice>
            </>
          }
        >
          <HelpChoice onPress={() => props.onOpen('safety-booklet')}>
            {readText('help.main.button.self_help')}
          </HelpChoice>
          <HelpChoice onPress={() => props.onOpen('habbo-way')}>{readText('help.main2.habboway.button')}</HelpChoice>
        </Show>
      </div>
      <Show
        when={!isInstructing()}
        fallback={
          <div class={styles['back']}>
            <LargeButton color="gray" onPress={() => setIsInstructing(false)}>
              {readText('generic.back')}
            </LargeButton>
          </div>
        }
      >
        <HelpLinks {...props} />
      </Show>
    </div>
  );
};
