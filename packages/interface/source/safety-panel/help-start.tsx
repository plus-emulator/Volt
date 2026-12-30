import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { isWebAddress } from '../is-web-address.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './safety-panel.module.css';
import type { SafetyTab } from './safety-tab.ts';

interface HelpStartProps {
  readonly faqUrl: string | undefined;
  readonly onChoose: (tab: SafetyTab) => void;
  readonly onOpenLicenses: () => void;
}

export const HelpStart = (props: HelpStartProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['start']}>
      <strong class={styles['heading']}>{readText('help.main.frame.title')}</strong>
      <div class={styles['welcome']}>
        <ArtIcon name="help-duck" title="" />
        <p class={styles['text']}>{readText('help.main.frame.description')}</p>
      </div>
      <div class={styles['choices']}>
        <PushButton isMainAction onPress={() => props.onChoose('chat')}>
          {readText('help.main.bully.subtitle')}
        </PushButton>
        <PushButton isMainAction onPress={() => props.onChoose('bully')}>
          {readText('help.main2.bully.button')}
        </PushButton>
      </div>
      <ul class={styles['links']}>
        <Show when={props.faqUrl && isWebAddress(props.faqUrl) && props.faqUrl}>
          {(address) => (
            <li>
              <ArtIcon name="help-link" title="" />
              <a href={address()} target="_blank" rel="noreferrer">
                {readText('help.main.faq.link.text')}
              </a>
            </li>
          )}
        </Show>
        <li>
          <ArtIcon name="help-link" title="" />
          <LinkButton onPress={() => props.onChoose('quiz')}>{readText('quiz.SafetyQuiz1.question.title')}</LinkButton>
        </li>
        <li>
          <ArtIcon name="help-link" title="" />
          <LinkButton onPress={() => props.onChoose('report')}>{readText('help.main.my.reports.status')}</LinkButton>
        </li>
        <li>
          <ArtIcon name="help-link" title="" />
          <LinkButton onPress={() => props.onChoose('blocked')}>Blocked players</LinkButton>
        </li>
        <li>
          <ArtIcon name="help-link" title="" />
          <LinkButton onPress={props.onOpenLicenses}>Third-party licenses</LinkButton>
        </li>
      </ul>
    </div>
  );
};
