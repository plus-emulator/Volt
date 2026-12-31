import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LargeButton } from '../large-button/large-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { HelpLinks } from './help-links.tsx';
import styles from './safety-panel.module.css';
import type { SafetyTab } from './safety-tab.ts';

export type HelpWindow = 'habbo-way' | 'licenses' | 'safety-booklet';

export interface HelpStartProps {
  readonly faqUrl: string | undefined;
  readonly onChoose: (tab: SafetyTab) => void;
  readonly onOpen: (name: HelpWindow) => void;
}

const Choice = (props: { readonly children: string; readonly onPress: () => void }) => (
  <LookButton look="thick" isMainAction onPress={props.onPress}>
    {props.children}
  </LookButton>
);

export const HelpStart = (props: HelpStartProps) => {
  const readText = useWindowTexts();
  const [isInstructing, setIsInstructing] = createSignal(false);
  return (
    <div class={styles['start']}>
      <strong class={styles['heading']}>{readText('help.main.frame.title')}</strong>
      <div class={styles['welcome']}>
        <ArtIcon name="help-duck" title="" />
        <p class={styles['text']}>{readText('help.main.frame.description')}</p>
      </div>
      <div class={styles['choices']}>
        <Show
          when={isInstructing()}
          fallback={
            <>
              <Choice onPress={() => setIsInstructing(true)}>{readText('help.main.help.title')}</Choice>
              <Choice onPress={() => props.onChoose('chat')}>{readText('help.main.bully.subtitle')}</Choice>
              <Choice onPress={() => props.onChoose('bully')}>{readText('help.main2.bully.button')}</Choice>
            </>
          }
        >
          <Choice onPress={() => props.onOpen('safety-booklet')}>{readText('help.main.button.self_help')}</Choice>
          <Choice onPress={() => props.onOpen('habbo-way')}>{readText('help.main2.habboway.button')}</Choice>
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
