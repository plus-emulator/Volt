import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LargeButton } from '../large-button/large-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { HelpChoice } from './help-choice.tsx';
import { GuideChoices } from './guide-choices.tsx';
import { HelpLinks } from './help-links.tsx';
import { MisbehaviorChoice } from './misbehavior-choice.tsx';
import styles from './safety-panel.module.css';
import type { SafetyPage } from './safety-tab.ts';

export type HelpWindow = 'habbo-way' | 'licenses' | 'own-reports' | 'own-sanctions' | 'safety-booklet';

export interface HelpStartProps {
  readonly controls: Pick<HotelControls, 'guides' | 'player' | 'safety'>;
  readonly onClose: () => void;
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
                chatHistory={props.controls.safety.chatHistory}
                player={props.controls.player}
                onPick={() => props.onChoose('player')}
              />
              <HelpChoice onPress={() => props.onChoose('bully')}>{readText('help.main2.bully.button')}</HelpChoice>
            </>
          }
        >
          <HelpChoice onPress={() => props.onOpen('safety-booklet')}>
            {readText('help.main.button.self_help')}
          </HelpChoice>
          <GuideChoices controls={props.controls} onClose={props.onClose} />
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
